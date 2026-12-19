import { CheckCircle, Clock, Package, Truck, Home, XCircle } from 'lucide-react';
import { ORDER_STATUSES, OrderStatus, StatusHistoryEntry } from '../lib/types';

const statusIcons: Record<string, JSX.Element> = {
  'Pending': <Clock size={20} />,
  'Confirmed': <CheckCircle size={20} />,
  'Shipped': <Package size={20} />,
  'Out for Delivery': <Truck size={20} />,
  'Delivered': <Home size={20} />,
};

interface Props {
  currentStatus: string;
  statusHistory: StatusHistoryEntry[];
}

export default function StatusTimeline({ currentStatus, statusHistory }: Props) {
  const currentIndex = ORDER_STATUSES.indexOf(currentStatus as OrderStatus);

  function getHistoryEntry(status: string) {
    return [...statusHistory].reverse().find((entry) => entry.status === status);
  }

  if (currentStatus === 'Cancelled') {
    const cancelEntry = getHistoryEntry('Cancelled');
    return (
      <div className="flex gap-4">
        <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 bg-red-600 text-white ring-4 ring-red-100">
          <XCircle size={20} />
        </div>
        <div>
          <p className="font-semibold text-gray-800">Order Cancelled</p>
          {cancelEntry ? (
            <p className="text-sm text-gray-500 mt-0.5">
              {new Date(cancelEntry.timestamp).toLocaleString('en-IN', {
                day: 'numeric', month: 'short', year: 'numeric',
                hour: '2-digit', minute: '2-digit',
              })}
            </p>
          ) : null}
          {cancelEntry?.note && (
            <p className="text-sm text-red-700 mt-1 bg-red-50 px-3 py-1.5 rounded-lg inline-block">
              {cancelEntry.note}
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-0">
      {ORDER_STATUSES.map((status, index) => {
        const isCompleted = index <= currentIndex;
        const isCurrent = status === currentStatus;
        const historyEntry = getHistoryEntry(status);
        const isLast = index === ORDER_STATUSES.length - 1;

        return (
          <div key={status} className="flex gap-4">
            {/* Icon + Line */}
            <div className="flex flex-col items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-colors ${
                isCurrent
                  ? 'bg-green-700 text-white ring-4 ring-green-100'
                  : isCompleted
                    ? 'bg-green-600 text-white'
                    : 'bg-gray-100 text-gray-400'
              }`}>
                {statusIcons[status]}
              </div>
              {!isLast && (
                <div className={`w-0.5 flex-1 min-h-8 my-1 ${isCompleted && index < currentIndex ? 'bg-green-400' : 'bg-gray-200'}`} />
              )}
            </div>

            {/* Content */}
            <div className={`pb-6 flex-1 ${isLast ? '' : ''}`}>
              <p className={`font-semibold ${isCompleted ? 'text-gray-800' : 'text-gray-400'}`}>
                {status}
              </p>
              {historyEntry ? (
                <p className="text-sm text-gray-500 mt-0.5">
                  {new Date(historyEntry.timestamp).toLocaleString('en-IN', {
                    day: 'numeric', month: 'short', year: 'numeric',
                    hour: '2-digit', minute: '2-digit',
                  })}
                </p>
              ) : (
                <p className="text-sm text-gray-400 mt-0.5">
                  {isCompleted ? 'Completed' : 'Pending'}
                </p>
              )}
              {historyEntry?.note && (
                <p className="text-sm text-green-700 mt-1 bg-green-50 px-3 py-1.5 rounded-lg inline-block">
                  {historyEntry.note}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
