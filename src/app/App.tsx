import { RouterProvider } from "react-router";
import { ToastProvider } from "../components/Toast";
import { CollectionProvider } from "../state/collection";
import { router } from "./router";

export default function App() {
  return (
    <CollectionProvider>
      <ToastProvider>
        <RouterProvider router={router} />
      </ToastProvider>
    </CollectionProvider>
  );
}
