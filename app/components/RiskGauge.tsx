export default function RiskGauge({ urgency, deadline, amounts }: { 
  urgency: string; 
  deadline: string; 
  amounts: { amount: string; purpose: string }[] 
}) {
  const riskLevel = urgency === 'URGENT' ? 95 : urgency === 'HIGH' ? 75 : urgency === 'MEDIUM' ? 45 : 20;
  const riskColor = urgency === 'URGENT' ? '#dc2626' : urgency === 'HIGH' ? '#ea580c' : urgency === 'MEDIUM' ? '#ca8a04' : '#16a34a';
  
  const totalAmount = amounts?.reduce((sum, a) => {
    const num = parseFloat(a.amount.replace(/[^\d.]/g, ''));
    return sum + (isNaN(num) ? 0 : num);
  }, 0) || 0;

  const formattedAmount = totalAmount > 0 
    ? totalAmount >= 100000 
      ? `₹${(totalAmount / 100000).toFixed(1)}L` 
      : `₹${totalAmount.toLocaleString('en-IN')}`
    : null;

  return (
    <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-200 mb-4">
      <div className="grid grid-cols-3 gap-4 text-center">
        {/* Risk Score */}
        <div>
          <div className="relative w-24 h-24 mx-auto mb-3">
            <svg className="w-24 h-24 transform -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="40" stroke="#e2e8f0" strokeWidth="8" fill="none" />
              <circle 
                cx="50" cy="50" r="40" 
                stroke={riskColor} 
                strokeWidth="8" 
                fill="none"
                strokeDasharray={`${riskLevel * 2.51} 251`}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-2xl font-bold" style={{ color: riskColor }}>{riskLevel}</span>
            </div>
          </div>
          <p className="text-xs font-bold text-slate-600 uppercase tracking-wide">Risk Score</p>
        </div>

        {/* Deadline */}
        <div className="flex flex-col items-center justify-center">
          <Calendar className="w-8 h-8 text-blue-600 mb-2" />
          <p className="text-sm font-bold text-slate-900 text-center leading-tight">
            {deadline || 'No deadline'}
          </p>
          <p className="text-xs font-bold text-slate-600 uppercase tracking-wide mt-1">Deadline</p>
        </div>

        {/* Financial Exposure */}
        <div className="flex flex-col items-center justify-center">
          <IndianRupee className="w-8 h-8 text-blue-600 mb-2" />
          <p className="text-2xl font-bold text-slate-900">
            {formattedAmount || '—'}
          </p>
          <p className="text-xs font-bold text-slate-600 uppercase tracking-wide mt-1">At Risk</p>
        </div>
      </div>
    </div>
  );
}