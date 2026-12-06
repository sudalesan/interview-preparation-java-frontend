import { titleCase } from '../utils/format'

export default function Badge({ value, kind }) {
  return <span className={`badge ${kind ? `badge-${kind}` : ''}`}>{titleCase(value)}</span>
}
