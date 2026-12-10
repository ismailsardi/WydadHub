import { notFound } from "next/navigation";

/** Any URL that matches no page lands here, so the 404 renders inside the localized layout. */
export default function CatchAll() {
  notFound();
}
