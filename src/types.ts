export interface GroceryItem {
  itemName: string;
  itemLocalName: string;
  category: string;
  priceInDestCurrency: number;
  priceInHomeCurrency: number;
  description: string;
}

export interface Country {
  name: string;
  code: string;
  flag: string;
  currency: string;
  symbol: string;
  // Estimated exchange rate: 1 unit of destination currency = X units of home currency (MYR)
  // E.g. For JPY to MYR, rate is 0.031.
  defaultRateToHome: number;
  groceries: GroceryItem[];
}

export interface ConversionHistory {
  id: string;
  timestamp: string;
  homeCountry: string;
  homeCurrency: string;
  destCountry: string;
  destCurrency: string;
  amountInDest: number;
  amountInHome: number;
  equivalentItemText: string;
}

export interface AICoachResponse {
  exchangeRate: number;
  exchangeRateDisplay: string;
  localGroceries: GroceryItem[];
  purchasingPowerIndex: string;
  touristTips: string[];
}
