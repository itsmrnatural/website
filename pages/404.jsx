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
          <ErrorScreen
            code="404"
            title="Page Not Found"
            description="Looks like this page took a break and never came back."
          />
        </Page>
      </Reveal>
    </>
  );
}

// Render inside <Page> instead of the temporary legacy container (see Shell).
NotFound.usesPageContainer = true;
