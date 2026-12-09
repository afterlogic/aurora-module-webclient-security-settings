import type { SecuritySectionDefinition } from '../types/securitySettings'

const securitySections: SecuritySectionDefinition[] = []

export function registerSecuritySection(definition: SecuritySectionDefinition): void {
  const index = securitySections.findIndex((section) => section.moduleName === definition.moduleName)

  if (index >= 0) {
    securitySections[index] = definition
    return
  }

  securitySections.push(definition)
}

export function getRegisteredSecuritySections(): SecuritySectionDefinition[] {
  return securitySections.filter((section) => (section.visible ? section.visible() : true))
}
