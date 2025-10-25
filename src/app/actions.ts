'use server';

import { scanReceiptAndFillBill } from '@/ai/flows/scan-receipt-fill-bill';
import { z } from 'zod';

const ScanReceiptInput = z.object({
  dataUri: z.string().refine(val => val.startsWith('data:image/'), {
    message: 'Invalid data URI for image.',
  }),
});

export async function scanReceipt(input: { dataUri: string }): Promise<{ success: boolean; billAmount?: number; error?: string }> {
  try {
    const validatedInput = ScanReceiptInput.safeParse(input);
    if (!validatedInput.success) {
      return { success: false, error: validatedInput.error.errors.map(e => e.message).join(' ') };
    }
    
    const result = await scanReceiptAndFillBill({ receiptDataUri: validatedInput.data.dataUri });

    if (result && typeof result.billAmount === 'number') {
      return { success: true, billAmount: result.billAmount };
    } else {
      return { success: false, error: 'Could not determine bill amount from receipt.' };
    }
  } catch (e) {
    console.error('Receipt scan failed:', e);
    const errorMessage = e instanceof Error ? e.message : 'An unexpected error occurred.';
    return { success: false, error: `An unexpected error occurred while scanning: ${errorMessage}` };
  }
}
