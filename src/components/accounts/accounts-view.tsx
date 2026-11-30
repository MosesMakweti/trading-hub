"use client";

import { Wallet, Landmark } from "lucide-react";

import { AccountCard } from "@/components/accounts/account-card";
import { PropFirmAccountDialog } from "@/components/accounts/prop-firm-account-dialog";
import { BrokerageAccountDialog } from "@/components/accounts/brokerage-account-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { StaggerList, StaggerItem } from "@/components/shared/motion";
import type { TradingAccountDTO } from "@/types/accounts";
import { DataSourceChip } from "@/components/accounts/data-source-chip";

export function AccountsView({
  propFirmAccounts,
  brokerageAccounts,
}: {
  propFirmAccounts: TradingAccountDTO[];
  brokerageAccounts: TradingAccountDTO[];
}) {
  return (
    <div className="space-y-10">
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="flex flex-wrap items-center gap-2 text-lg font-semibold">
              Prop firm accounts
              <DataSourceChip kind="real" />
            </h2>
            <p className="text-sm text-muted-foreground">
              Funded and challenge accounts, with automatic ROI.
            </p>
          </div>
          <PropFirmAccountDialog mode="create" />
        </div>
        {propFirmAccounts.length === 0 ? (
          <EmptyState
            icon={Landmark}
            size="compact"
            title="No prop firm accounts yet"
            description="Add your first challenge or funded account to start tracking ROI."
          />
        ) : (
          <StaggerList className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {propFirmAccounts.map((account) => (
              <StaggerItem key={account.id}>
                <AccountCard account={account} />
              </StaggerItem>
            ))}
          </StaggerList>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="flex flex-wrap items-center gap-2 text-lg font-semibold">
              Personal brokerage accounts
              <DataSourceChip kind="real" />
            </h2>
            <p className="text-sm text-muted-foreground">
              Your own live/demo accounts, with net profit and return.
            </p>
          </div>
          <BrokerageAccountDialog mode="create" />
        </div>
        {brokerageAccounts.length === 0 ? (
          <EmptyState
            icon={Wallet}
            size="compact"
            title="No brokerage accounts yet"
            description="Add a personal account to start tracking profit and return."
          />
        ) : (
          <StaggerList className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {brokerageAccounts.map((account) => (
              <StaggerItem key={account.id}>
                <AccountCard account={account} />
              </StaggerItem>
            ))}
          </StaggerList>
        )}
      </section>
    </div>
  );
}
