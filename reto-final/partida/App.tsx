import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RootNavigator } from './src/navigation/RootNavigator';



const queryClient = new QueryClient({
  defaultOptions: {
      queries: { staleTime: 1000 * 30, retry: 3 },
  },
});


export default function App(): React.JSX.Element {
  return (
    <QueryClientProvider client={queryClient}>
      <RootNavigator />
    </QueryClientProvider>
  );
}
