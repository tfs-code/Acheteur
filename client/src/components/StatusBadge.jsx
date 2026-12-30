const LABELS = { pending: "Pending", paid: "Paid", cancelled: "Cancelled" };

export default function StatusBadge({ status }) {
    return <span className={`badge badge-${status}`}>{LABELS[status] || status}</span>;
}
