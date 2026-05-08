import { useMemo, useState } from 'react'
import { useBusinessOS } from '../context/BusinessOSContext.jsx'
import { FormError, FormField, FormSuccess, GhostBtn, InfoCard, Input, MetricCard, MetricGrid, Modal, ModalActions, Page, PageHeader, PrimaryBtn, SectionCard, SubtleCard } from '../components/ui.jsx'

export default function SettingsPage() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const { handleLogout, saveSettings, setSettingsForm, settingsForm } = useBusinessOS()

  const hasPinChange = useMemo(
    () => Boolean(settingsForm.currentPin || settingsForm.newPin || settingsForm.confirmNewPin),
    [settingsForm.confirmNewPin, settingsForm.currentPin, settingsForm.newPin],
  )

  const handleSubmit = event => {
    saveSettings(event)
  }

  return (
    <>
      <Page>
        <PageHeader title="Settings" description="Important controls, cleaner layout." actions={<PrimaryBtn type="button" onClick={() => setIsModalOpen(true)}>Edit settings</PrimaryBtn>} />
        <div className="grid gap-5 xl:grid-cols-[0.95fr_1.05fr]">
          <SectionCard eyebrow="Settings" title="Important controls, cleaner layout." className="self-start">
            <MetricGrid>
              <MetricCard label="Business name" value={settingsForm.businessName} className="[&>p:nth-child(2)]:text-xl" />
              <MetricCard label="Currency" value={settingsForm.currencySymbol} className="[&>p:nth-child(2)]:text-xl" />
              <MetricCard label="Low stock threshold" value={`${settingsForm.lowStockThreshold}g`} className="[&>p:nth-child(2)]:text-xl" />
              <MetricCard label="PIN status" value={hasPinChange ? 'PIN update in progress' : 'No pending PIN change'} className="[&>p:nth-child(2)]:text-xl [&>p:nth-child(2)]:tracking-normal" />
            </MetricGrid>
          </SectionCard>

          <SectionCard eyebrow="Security" title="Session and account controls">
            <div className="space-y-4">
              <InfoCard
                title="Edit preferences in modal"
                description="Settings page ko intentionally lighter rakha gaya hai taake har field ek sath screen par na ho. Detailed form modal ke andar khulta hai."
              />
              <div className="flex flex-wrap gap-3">
                <PrimaryBtn type="button" onClick={() => setIsModalOpen(true)}>Open settings</PrimaryBtn>
                <GhostBtn type="button" onClick={handleLogout}>Logout</GhostBtn>
              </div>
            </div>
          </SectionCard>
        </div>
      </Page>

      <Modal open={isModalOpen} onClose={() => setIsModalOpen(false)} title="Business settings">
        <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
          <div className="grid gap-4 sm:grid-cols-3">
            <FormField label="Business Name"><Input value={settingsForm.businessName} onChange={event => setSettingsForm(current => ({ ...current, businessName: event.target.value, success: '' }))} /></FormField>
            <FormField label="Currency Symbol"><Input value={settingsForm.currencySymbol} onChange={event => setSettingsForm(current => ({ ...current, currencySymbol: event.target.value, success: '' }))} /></FormField>
            <FormField label="Low Stock Threshold (g)"><Input type="number" min="0" step="0.01" value={settingsForm.lowStockThreshold} onChange={event => setSettingsForm(current => ({ ...current, lowStockThreshold: event.target.value, success: '' }))} /></FormField>
          </div>

          <SubtleCard className="rounded-2xl p-4">
            <p className="mb-4 text-sm text-[var(--text-muted)]">Change PIN. Blank fields ka matlab current PIN unchanged rahega.</p>
            <div className="grid gap-4 sm:grid-cols-3">
              <FormField label="Current PIN"><Input type="password" inputMode="numeric" maxLength={4} value={settingsForm.currentPin} onChange={event => setSettingsForm(current => ({ ...current, currentPin: event.target.value.replace(/\D/g, '').slice(0, 4), success: '' }))} placeholder="• • • •" /></FormField>
              <FormField label="New PIN"><Input type="password" inputMode="numeric" maxLength={4} value={settingsForm.newPin} onChange={event => setSettingsForm(current => ({ ...current, newPin: event.target.value.replace(/\D/g, '').slice(0, 4), success: '' }))} placeholder="• • • •" /></FormField>
              <FormField label="Confirm New PIN"><Input type="password" inputMode="numeric" maxLength={4} value={settingsForm.confirmNewPin} onChange={event => setSettingsForm(current => ({ ...current, confirmNewPin: event.target.value.replace(/\D/g, '').slice(0, 4), success: '' }))} placeholder="• • • •" /></FormField>
            </div>
          </SubtleCard>

          {settingsForm.error && <FormError>{settingsForm.error}</FormError>}
          {settingsForm.success && <FormSuccess>{settingsForm.success}</FormSuccess>}

          <ModalActions>
            <GhostBtn type="button" onClick={() => setIsModalOpen(false)}>Close</GhostBtn>
            <PrimaryBtn type="submit">Save settings</PrimaryBtn>
          </ModalActions>
        </form>
      </Modal>
    </>
  )
}
