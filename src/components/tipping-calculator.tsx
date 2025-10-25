"use client";

import { useState, useMemo, useRef, type ChangeEvent } from "react";
import {
  Camera,
  Minus,
  Plus,
  Users,
  Wallet,
  Percent,
  Loader2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SplitTipLogo } from "@/components/icons";
import { useToast } from "@/hooks/use-toast";
import { scanReceipt } from "@/app/actions";

const tipOptions = [15, 20, 25];

export function TippingCalculator() {
  const { toast } = useToast();
  const [bill, setBill] = useState<number | string>("");
  const [tipPercentage, setTipPercentage] = useState<number>(15);
  const [customTip, setCustomTip] = useState<number | string>("");
  const [splitCount, setSplitCount] = useState<number>(1);
  const [isScanning, setIsScanning] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const billValue = useMemo(() => {
    const parsed = parseFloat(String(bill));
    return isNaN(parsed) || parsed < 0 ? 0 : parsed;
  }, [bill]);

  const tipValue = useMemo(() => {
    const parsedCustom = parseFloat(String(customTip));
    if (!isNaN(parsedCustom) && parsedCustom >= 0) {
      return parsedCustom;
    }
    return tipPercentage;
  }, [customTip, tipPercentage]);

  const tipAmount = useMemo(() => billValue * (tipValue / 100), [billValue, tipValue]);
  const totalAmount = useMemo(() => billValue + tipAmount, [billValue, tipAmount]);
  const amountPerPerson = useMemo(() => (splitCount > 0 ? totalAmount / splitCount : 0), [totalAmount, splitCount]);

  const handleBillChange = (e: ChangeEvent<HTMLInputElement>) => {
    setBill(e.target.value);
  };

  const handleCustomTipChange = (e: ChangeEvent<HTMLInputElement>) => {
    setCustomTip(e.target.value);
    if (e.target.value !== "") {
      setTipPercentage(0); // Deselect standard options when custom is used
    }
  };

  const handleTipOptionClick = (tip: number) => {
    setTipPercentage(tip);
    setCustomTip(""); // Clear custom tip when standard option is selected
  };

  const handleSplitChange = (increment: number) => {
    setSplitCount((prev) => Math.max(1, prev + increment));
  };

  const handleScanClick = () => {
    fileInputRef.current?.click();
  };
  
  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsScanning(true);
    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = async () => {
        const dataUri = reader.result as string;
        const result = await scanReceipt({ dataUri });

        if (result.success && typeof result.billAmount === 'number') {
          setBill(result.billAmount.toFixed(2));
          toast({
            title: "Scan Successful",
            description: `Bill amount set to $${result.billAmount.toFixed(2)}.`,
          });
        } else {
          toast({
            variant: "destructive",
            title: "Scan Failed",
            description: result.error || "Could not read the bill amount.",
          });
        }
      };
      reader.onerror = () => {
        toast({
            variant: "destructive",
            title: "File Error",
            description: "Could not read the selected file.",
        });
      }
    } catch (error) {
       const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred.";
      toast({
        variant: "destructive",
        title: "Scan Error",
        description: errorMessage,
      });
    } finally {
        setIsScanning(false);
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto shadow-2xl bg-card/80 backdrop-blur-sm border-primary/20 transition-all duration-300">
      <CardHeader className="text-center">
        <div className="flex justify-center items-center gap-4 mb-2">
            <SplitTipLogo className="w-12 h-12 text-primary" />
            <CardTitle className="text-4xl font-headline tracking-tight">SplitTip</CardTitle>
        </div>
        <CardDescription className="font-body">Calculate tips and split bills with ease.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-8 pt-4">
        <div className="space-y-2 relative">
          <Label htmlFor="bill" className="flex items-center gap-2 text-md font-medium text-muted-foreground"><Wallet size={16} /> Bill Amount</Label>
          <div className="flex items-center gap-2">
            <span className="text-2xl font-semibold pl-3 text-primary/80">$</span>
            <Input
              id="bill"
              type="number"
              placeholder="0.00"
              value={bill}
              onChange={handleBillChange}
              className="text-3xl h-14 font-headline tracking-wider pl-1 border-0 border-b-2 bg-transparent rounded-none focus-visible:ring-0 focus:border-primary transition-colors"
            />
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
              accept="image/*"
            />
            <Button size="icon" variant="ghost" className="rounded-full" onClick={handleScanClick} disabled={isScanning} aria-label="Scan Receipt">
              {isScanning ? <Loader2 className="animate-spin" /> : <Camera />}
            </Button>
          </div>
        </div>

        <div className="space-y-3">
          <Label className="flex items-center gap-2 text-md font-medium text-muted-foreground"><Percent size={16}/> Select Tip</Label>
          <div className="grid grid-cols-4 gap-2">
            {tipOptions.map((tip) => (
              <Button
                key={tip}
                variant={tipPercentage === tip ? "default" : "outline"}
                onClick={() => handleTipOptionClick(tip)}
                className="text-md h-12 transition-all duration-300"
              >
                {tip}%
              </Button>
            ))}
            <div className="relative">
              <Input
                id="custom-tip"
                type="number"
                placeholder="Custom"
                value={customTip}
                onChange={handleCustomTipChange}
                className="text-md h-12 text-center pr-6"
              />
              <span className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground">%</span>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <Label htmlFor="split" className="flex items-center gap-2 text-md font-medium text-muted-foreground"><Users size={16} /> Split</Label>
          <div className="flex items-center justify-center gap-4">
            <Button size="icon" variant="outline" className="rounded-full" onClick={() => handleSplitChange(-1)} disabled={splitCount <= 1}><Minus /></Button>
            <span className="text-4xl font-headline w-20 text-center">{splitCount}</span>
            <Button size="icon" variant="outline" className="rounded-full" onClick={() => handleSplitChange(1)}><Plus /></Button>
          </div>
        </div>
      </CardContent>
      <CardFooter className="p-4">
        <div className="w-full bg-primary/10 rounded-lg p-6 space-y-4">
            <div className="flex justify-between items-center text-lg">
                <span className="text-muted-foreground">Tip Amount</span>
                <span className="font-headline font-semibold">${tipAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center text-lg">
                <span className="text-muted-foreground">Total Bill</span>
                <span className="font-headline font-semibold">${totalAmount.toFixed(2)}</span>
            </div>
            <div className="border-t border-dashed border-primary/30 my-2"></div>
            <div className="flex justify-between items-center text-3xl font-bold text-primary">
                <span className="font-headline">Each Pays</span>
                <span className="font-headline">${amountPerPerson.toFixed(2)}</span>
            </div>
        </div>
      </CardFooter>
    </Card>
  );
}
