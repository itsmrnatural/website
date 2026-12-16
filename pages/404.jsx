import Seo from "@components/Seo";
import { ErrorScreen, Page, Reveal } from "@components/ui";

/**
 * 404 Not Found: the shared ErrorScreen inside the shell, with real exits to Home,
 * Projects and Blog.
 */
export default function NotFound() {
  return (
    <>
      <Seo title="404" noindex />

      <Reveal>
        <Page width="measure">
          <ErrorScreen />
        </Page>
      </Reveal>
    </>
  );
}

