const BLOOD_GROUP_MAP = {
  'A+': 'a-pos', 'A-': 'a-neg', 'B+': 'b-pos', 'B-': 'b-neg',
  'O+': 'o-pos', 'O-': 'o-neg', 'AB+': 'ab-pos', 'AB-': 'ab-neg',
};

export function BloodGroupBadge({ bloodGroup, small }) {
  return (
    <span className={`blood-badge ${BLOOD_GROUP_MAP[bloodGroup] || ''}`}
      style={small ? { fontSize: 11, padding: '3px 10px' } : {}}>
      {bloodGroup}
    </span>
  );
}

export function UrgencyBadge({ urgency }) {
  const label = urgency.charAt(0).toUpperCase() + urgency.slice(1);
  return (
    <span className={`urgency-badge urgency-${urgency}`}>
      <span className="dot" />
      {label}
    </span>
  );
}
