import { ErrorBoundary } from "./ErrorBoundary";
import { BillPage } from "./features/bill/BillPage";

export function App() {
  return (
    <ErrorBoundary>
      <BillPage />
    </ErrorBoundary>
  );
}
