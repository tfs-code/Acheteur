export default function Loading({ label = "Loading..." }) {
    return (
        <p className="status-message" role="status">
            {label}
        </p>
    );
}
