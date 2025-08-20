export type RootStackParamList = {
  Onboarding: undefined;
  Home: undefined;
  Result: {
    disease: string;
    confidence: number;
    image: string;
  };
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}