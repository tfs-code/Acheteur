export default function ErrorMessage({ error, onRetry }) {
    if (!error) {
        return null;
    }
    return (
        <div className="alert alert-error" role="alert">
            <span>{typeof error === "string" ? error : error.message}</span>
            {onRetry && (
                <button type="button" className="button button-small" onClick={onRetry}>
                    Try again
                </button>
            )}
        </div>
    );
}
