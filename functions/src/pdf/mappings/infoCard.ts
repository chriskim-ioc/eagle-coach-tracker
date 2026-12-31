// PDF field mapping for Eagle Info Card template.
import type { Scout } from '../../../../shared/src/types'
import { formatDate, formatCurrency, formatFullName } from '../../../../shared/src/formatters'

export interface InfoCardData {
  scout_name: string
  bor_date: string
  unit: string
  district: string
  project_description: string
  beneficiary: string
  beneficiary_address: string
  parent_name_email: string
  hours: string
  cost: string
}

// Maps scout data to PDF fields for the info card.
export function mapInfoCardData(scout: Scout): InfoCardData {
  return {
    scout_name: formatFullName(scout.firstName, scout.lastName),
    bor_date: scout.stageDates?.bor_passed ? formatDate(scout.stageDates.bor_passed) : '',
    unit: scout.unitId || '',
    district: '', // Not in current data model - leave blank
    project_description: scout.project?.title || '',
    beneficiary: scout.project?.beneficiaryName || '',
    beneficiary_address: scout.project?.beneficiaryAddress || '',
    parent_name_email: scout.parentName && scout.parentEmail 
      ? `${scout.parentName} (${scout.parentEmail})` 
      : '',
    hours: scout.project?.hours?.toString() || '',
    cost: formatCurrency(scout.project?.cost || 0),
  }
}