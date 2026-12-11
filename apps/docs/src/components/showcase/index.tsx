// Adapted from shadcn/ui at f50887a (MIT, see the project LICENSE).

import type { Component } from "solid-js"

import MessageScrollerDemo from "~/registry/examples/message-scroller-demo"

import { AccountAccess } from "./account-access"
import { AnalyticsCard } from "./analytics-card"
import { ClaimableBalance } from "./claimable-balance"
import { ContributionHistory } from "./contribution-history"
import { DividendIncome } from "./dividend-income"
import { EmptyDistributeTrack } from "./empty-distribute-track"
import { NewMilestone } from "./new-milestone"
import { NotificationSettings } from "./notification-settings"
import { Payments } from "./payments"
import { PayoutThreshold } from "./payout-threshold"
import { PowerUsage } from "./power-usage"
import { QrConnect } from "./qr-connect"
import { SavingsTargets } from "./savings-targets"
import { SidebarNav } from "./sidebar-nav"
import { AccountAccess as SkeletonAccountAccess } from "./skeleton/account-access"
import { AnalyticsCard as SkeletonAnalyticsCard } from "./skeleton/analytics-card"
import { ClaimableBalance as SkeletonClaimableBalance } from "./skeleton/claimable-balance"
import { ContributionHistory as SkeletonContributionHistory } from "./skeleton/contribution-history"
import { DividendIncome as SkeletonDividendIncome } from "./skeleton/dividend-income"
import { EmptyDistributeTrack as SkeletonEmptyDistributeTrack } from "./skeleton/empty-distribute-track"
import { NewMilestone as SkeletonNewMilestone } from "./skeleton/new-milestone"
import { NotificationSettings as SkeletonNotificationSettings } from "./skeleton/notification-settings"
import { Payments as SkeletonPayments } from "./skeleton/payments"
import { PayoutThreshold as SkeletonPayoutThreshold } from "./skeleton/payout-threshold"
import { PowerUsage as SkeletonPowerUsage } from "./skeleton/power-usage"
import { QrConnect as SkeletonQrConnect } from "./skeleton/qr-connect"
import { SavingsTargets as SkeletonSavingsTargets } from "./skeleton/savings-targets"
import { TransferFunds as SkeletonTransferFunds } from "./skeleton/transfer-funds"
import { UIElements as SkeletonUIElements } from "./skeleton/ui-elements"
import { UIElements } from "./ui-elements"

function MessageScroller() {
  return (
    <div class="**:[.text-center.text-xs]:hidden">
      <MessageScrollerDemo />
    </div>
  )
}

export type ShowcaseCard = { id: string; component: Component }

// The home page and the /preview page show exactly these cards, column by column.
export const showcaseColumns: readonly {
  class: string
  cards: readonly ShowcaseCard[]
}[] = [
  {
    class: "flex flex-col items-start gap-(--gap)",
    cards: [
      { id: "ui-elements", component: UIElements },
      { id: "sidebar-nav", component: SidebarNav },
      { id: "savings-targets", component: SavingsTargets }
    ]
  },
  {
    class: "hidden flex-col gap-(--gap) lg:flex",
    cards: [
      { id: "contribution-history", component: ContributionHistory },
      { id: "claimable-balance", component: ClaimableBalance },
      { id: "dividend-income", component: DividendIncome }
    ]
  },
  {
    class: "hidden flex-col gap-(--gap) min-[1400px]:flex",
    cards: [
      { id: "new-milestone", component: NewMilestone },
      { id: "payout-threshold", component: PayoutThreshold },
      { id: "account-access", component: AccountAccess }
    ]
  },
  {
    class: "flex flex-col gap-(--gap)",
    cards: [
      { id: "qr-connect", component: QrConnect },
      { id: "message-scroller", component: MessageScroller },
      { id: "payments", component: Payments }
    ]
  },
  {
    class: "hidden flex-col gap-(--gap) min-[1900px]:flex",
    cards: [
      { id: "empty-distribute-track", component: EmptyDistributeTrack },
      { id: "analytics-card", component: AnalyticsCard },
      { id: "notification-settings", component: NotificationSettings },
      { id: "power-usage", component: PowerUsage }
    ]
  }
]

// Decoration around the cards on very wide screens. It needs no JavaScript.
export function CardsSkeletonRails() {
  return (
    <div
      aria-hidden="true"
      class="pointer-events-none absolute inset-x-0 top-12 z-10 hidden min-[2200px]:block [&_[data-slot=skeleton]:nth-child(even)]:hidden"
    >
      <div class="absolute top-0 left-[calc(50%-950px-var(--rail-width)-var(--gap))] grid w-(--rail-width) grid-cols-[repeat(2,var(--rail-column))] gap-(--gap) opacity-50 [--rail-column:20rem] [--rail-width:calc(var(--rail-column)*2+var(--gap))]">
        <div class="flex flex-col gap-(--gap)">
          <SkeletonContributionHistory />
          <SkeletonClaimableBalance />
          <SkeletonDividendIncome />
          <SkeletonPayoutThreshold />
        </div>
        <div class="flex flex-col gap-(--gap)">
          <SkeletonUIElements />
          <SkeletonSavingsTargets />
          <SkeletonNewMilestone />
          <SkeletonPayoutThreshold />
          <SkeletonAccountAccess />
        </div>
      </div>
      <div class="absolute top-0 right-[calc(50%-950px-var(--rail-width)-var(--gap))] grid w-(--rail-width) grid-cols-[repeat(2,var(--rail-column))] gap-(--gap) opacity-50 [--rail-column:20rem] [--rail-width:calc(var(--rail-column)*2+var(--gap))]">
        <div class="flex flex-col gap-(--gap)">
          <SkeletonNewMilestone />
          <SkeletonPayoutThreshold />
          <SkeletonAccountAccess />
          <SkeletonQrConnect />
          <SkeletonTransferFunds />
          <SkeletonPayments />
          <SkeletonEmptyDistributeTrack />
        </div>
        <div class="flex flex-col gap-(--gap)">
          <SkeletonQrConnect />
          <SkeletonTransferFunds />
          <SkeletonPayments />
          <SkeletonEmptyDistributeTrack />
          <SkeletonAnalyticsCard />
          <SkeletonNotificationSettings />
          <SkeletonPowerUsage />
        </div>
      </div>
    </div>
  )
}
