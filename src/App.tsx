import { BrowserRouter } from "react-router-dom";
import { Toaster } from "sonner";
import Router from "./pages/router";

export const BASE_PATH = "/budget-management";

function App() {
  return (
    <BrowserRouter basename={BASE_PATH}>
      <div className='bm'>
        <Toaster richColors position='bottom-right' />
        {/* This app isn't supposed to be used as a standalone app. It is supposed to be used as a micro-frontend. */}
        {/* Only if you want to test in local, uncomment the router below */}
        <Router />
      </div>
    </BrowserRouter>
  );
}

export default App;
