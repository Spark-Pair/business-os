import { useBusinessOS } from '../context/BusinessOSContext.jsx'
import { formatCurrency, VIEW_MONTH, VIEW_TODAY } from '../lib/business-os.js'
import { MetricCard, MetricGrid, Page, PageHeader, SectionCard, SubtleCard, Toggle } from '../components/ui.jsx'

export default function DashboardPage() {
  const { currency, dashboardMetrics, dashboardView, data, setDashboardView } = useBusinessOS()

  return (
    <Page>
      <PageHeader
        title="Dashboard"
        description="Business performance snapshot"
        actions={
          <div className="flex gap-1 rounded-lg bg-[#F7F7F5] p-1">
            {[VIEW_TODAY, VIEW_MONTH].map(view => (
              <Toggle key={view} active={dashboardView === view} onClick={() => setDashboardView(view)}>
                {view}
              </Toggle>
            ))}
          </div>
        }
      />

    <div className="space-y-4">
      <SectionCard eyebrow="Overview" title="Business performance snapshot" actions={<p className="text-sm text-[#888780]">{data.settings.lowStockThreshold}g threshold</p>} />

      <MetricGrid className="md:grid-cols-2 xl:grid-cols-4">
        {[
          ['Gross Profit', formatCurrency(dashboardMetrics.grossProfit, currency), `${dashboardMetrics.salesCount} sales in scope`],
          ['Revenue', formatCurrency(dashboardMetrics.salesRevenue, currency), dashboardView === VIEW_TODAY ? 'Today' : 'This month'],
          ['Receivables', formatCurrency(dashboardMetrics.receivables, currency), 'Customer balances due'],
          ['Low Stock', String(dashboardMetrics.lowStockCount), `Threshold ${data.settings.lowStockThreshold}g`],
        ].map(([label, value, sub]) => (
          <MetricCard key={label} label={label} value={value} hint={sub} />
        ))}
      </MetricGrid>

      <SectionCard eyebrow="Profit overview" title="Gross & net profit at a glance">
        <SubtleCard className="grid gap-4 rounded-2xl p-5 lg:grid-cols-[1fr_1fr_auto]">
          <div>
            <p className="mb-1 text-[10px] font-medium uppercase tracking-widest text-[#888780]">Gross Profit</p>
            <p className="text-[30px] font-medium text-[#1a1a1a]">{formatCurrency(dashboardMetrics.grossProfit, currency)}</p>
          </div>
          <div>
            <p className="mb-1 text-[10px] font-medium uppercase tracking-widest text-[#888780]">Net Profit</p>
            <p className={`text-[30px] font-medium ${dashboardMetrics.netProfit >= 0 ? 'text-[#0F6E56]' : 'text-[#A32D2D]'}`}>
              {formatCurrency(dashboardMetrics.netProfit, currency)}
            </p>
          </div>
          <div className="self-end pb-1">
            <p className="text-sm text-[#888780]">
              {dashboardMetrics.salesCount} sales · Expenses: {formatCurrency(dashboardMetrics.expenseTotal, currency)}
            </p>
          </div>
        </SubtleCard>
      </SectionCard>

      <MetricGrid className="xl:grid-cols-4">
        {[
          ['Revenue', formatCurrency(dashboardMetrics.salesRevenue, currency)],
          ['Cash Sales', formatCurrency(dashboardMetrics.cashSales, currency)],
          ['Credit Sales', formatCurrency(dashboardMetrics.creditSales, currency)],
          ['Purchases', formatCurrency(dashboardMetrics.purchaseValue, currency)],
          ['Expenses', formatCurrency(dashboardMetrics.expenseTotal, currency)],
          ['Receivables', formatCurrency(dashboardMetrics.receivables, currency)],
          ['Payables', formatCurrency(dashboardMetrics.payables, currency)],
          ['Low Stock Items', String(dashboardMetrics.lowStockCount)],
        ].map(([label, value]) => (
          <MetricCard key={label} label={label} value={value} className="[&>p:nth-child(2)]:text-lg" />
        ))}
      </MetricGrid>
    </div>
    </Page>
  )
}
