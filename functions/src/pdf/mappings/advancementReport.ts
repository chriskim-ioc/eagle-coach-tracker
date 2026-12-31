// PDF field mapping for Eagle Advancement Report template.
import type { Scout } from '../../../../shared/src/types'
import { formatDate, formatCurrency, formatFullName } from '../../../../shared/src/formatters'

export interface AdvancementReportData {
  unit_number: string
  district: string
  leader: string
  address: string
  city: string
  state: string
  zip: string
  expiration_date: string
  board_1: string
  board_2: string
  scout_name: string
  bor_date: string
  project_description: string
  beneficiary: string
  hours: string
  cost: string
}

// Maps scout data to PDF fields for the advancement report.
export function mapAdvancementReportData(scout: Scout): AdvancementReportData {
  return {
    unit_number: scout.unitId || '',
    district: '', // Not in current data model - leave blank
    leader: '', // Not in current data model - leave blank
    address: '', // Not in current data model - leave blank
    city: '', // Not in current data model - leave blank
    state: '', // Not in current data model - leave blank
    zip: '', // Not in current data model - leave blank
    expiration_date: scout.eagleDeadline || '',
    board_1: '', // To be filled by BOR data if available
    board_2: '', // To be filled by BOR data if available
    scout_name: formatFullName(scout.firstName, scout.lastName),
    bor_date: scout.stageDates?.bor_passed ? formatDate(scout.stageDates.bor_passed) : '',
    project_description: scout.project?.title || '',
    beneficiary: scout.project?.beneficiaryName || '',
    hours: scout.project?.hours?.toString() || '',
    cost: formatCurrency(scout.project?.cost || 0),
  }
}