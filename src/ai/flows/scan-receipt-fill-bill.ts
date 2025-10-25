'use server';

/**
 * @fileOverview Scans a receipt image and extracts the total bill amount.
 *
 * - scanReceiptAndFillBill - A function that handles the receipt scanning and bill amount extraction process.
 * - ScanReceiptFillBillInput - The input type for the scanReceiptAndFillBill function.
 * - ScanReceiptFillBillOutput - The return type for the scanReceiptAndFillBill function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ScanReceiptFillBillInputSchema = z.object({
  receiptDataUri: z
    .string()
    .describe(
      'A photo of a receipt, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' // Properly escaped quotes
    ),
});
export type ScanReceiptFillBillInput = z.infer<typeof ScanReceiptFillBillInputSchema>;

const ScanReceiptFillBillOutputSchema = z.object({
  billAmount: z
    .number()
    .describe('The total bill amount extracted from the receipt.')
    .optional(),
});
export type ScanReceiptFillBillOutput = z.infer<typeof ScanReceiptFillBillOutputSchema>;

export async function scanReceiptAndFillBill(
  input: ScanReceiptFillBillInput
): Promise<ScanReceiptFillBillOutput> {
  return scanReceiptFillBillFlow(input);
}

const extractBillAmountTool = ai.defineTool({
  name: 'extractBillAmount',
  description: 'Extracts the total bill amount from a receipt image.',
  inputSchema: z.object({
    text: z.string().describe('The text extracted from the receipt image.'),
  }),
  outputSchema: z.number().optional(),
},
async (input) => {
  const regex = /(\$?\d+(\.\d{2})?)/g; // Regex to find currency amounts
  const matches = input.text.match(regex);

  if (matches) {
    // Convert matches to numbers and filter out NaN values
    const amounts = matches.map(match => Number(match.replace("$", ""))).filter(amount => !isNaN(amount));
    if (amounts.length > 0) {
      // Return the largest amount, assuming it's the total bill amount
      return Math.max(...amounts);
    }
  }

  return undefined;
});

const prompt = ai.definePrompt({
  name: 'scanReceiptFillBillPrompt',
  input: {schema: ScanReceiptFillBillInputSchema},
  output: {schema: ScanReceiptFillBillOutputSchema},
  tools: [extractBillAmountTool],
  prompt: `You are a receipt scanning assistant. Extract the total bill amount from the receipt image. Use the extractBillAmount tool to extract the amount.

Receipt Image: {{media url=receiptDataUri}}
`,
});

const scanReceiptFillBillFlow = ai.defineFlow(
  {
    name: 'scanReceiptFillBillFlow',
    inputSchema: ScanReceiptFillBillInputSchema,
    outputSchema: ScanReceiptFillBillOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
