import Seo from "@components/Seo";
import { ErrorScreen, Page, Reveal } from "@components/ui";

/**
 * Custom error page for every status code Next renders outside 404.jsx. Same ErrorScreen
 * as the 404, so the two cannot drift apart.
 * @param {Object} props
 * @param {number} props.statusCode - HTTP status code
 */
function ErrorPage({ statusCode }) {
  // Default to 500 if no status code
  const code = statusCode || 500;
  const isServerError = code >= 500;
  const isNotFound = code === 404;

  const title = isServerError
    ? "Internal Server Error"
    : isNotFound
      ? "Page Not Found"
      : "An Error Occurred";

  const description = isServerError
    ? "Oops! Looks like the server spilled its coffee."
    : isNotFound
      ? "Looks like this page took a coffee break and never came back."
      : "Something unexpected happened. Please try again.";

  return (
    <>
      <Seo title={String(code)} noindex />

      <Reveal>
        <Page width="measure">
          <ErrorScreen
            code={String(code)}
            title={title}
            description={description}
            onRetry={isServerError ? () => window.location.reload() : undefined}
          />
        </Page>
      </Reveal>
    </>
  );
}

ErrorPage.getInitialProps = ({ res, err }) => {
  const statusCode = res ? res.statusCode : err ? err.statusCode : 404;
  return { statusCode };
};

// Render inside <Page> instead of the temporary legacy container (see Shell).
ErrorPage.usesPageContainer = true;

export default ErrorPage;
