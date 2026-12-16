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

  return (
    <>
      <Seo title={String(code)} noindex />

      <Reveal>
        <Page width="measure">
          <ErrorScreen
            code={String(code)}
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


export default ErrorPage;
