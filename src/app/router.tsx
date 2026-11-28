import { createBrowserRouter } from "react-router";
import { CollectionPage } from "../features/collection/CollectionPage";
import { MachinePage } from "../features/machine/MachinePage";
import { NotFoundPage } from "./NotFoundPage";
import { RootLayout } from "./RootLayout";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: RootLayout,
    children: [
      { index: true, Component: MachinePage },
      { path: "collection", Component: CollectionPage },
      { path: "*", Component: NotFoundPage },
    ],
  },
]);
