"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { INDUSTRY_OPTIONS, STATUS_OPTIONS } from "@/modules/merchant/types";

interface MerchantListFiltersProps {
  initialSearch: string;
  initialIndustry: string;
  initialStatus: string;
}

export function MerchantListFilters({
  initialSearch,
  initialIndustry,
  initialStatus,
}: MerchantListFiltersProps) {
  const router = useRouter();
  const [search, setSearch] = useState(initialSearch);
  const [industry, setIndustry] = useState(initialIndustry);
  const [status, setStatus] = useState(initialStatus);

  function applyFilters(nextSearch: string, nextIndustry: string, nextStatus: string) {
    const params = new URLSearchParams();
    if (nextSearch.trim()) {
      params.set("search", nextSearch.trim());
    }
    if (nextIndustry) {
      params.set("industry", nextIndustry);
    }
    if (nextStatus) {
      params.set("status", nextStatus);
    }
    const qs = params.toString();
    router.push(qs ? `/merchants?${qs}` : "/merchants");
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    applyFilters(search, industry, status);
  }

  function handleReset() {
    setSearch("");
    setIndustry("");
    setStatus("");
    router.push("/merchants");
  }

  const hasFilters = Boolean(initialSearch || initialIndustry || initialStatus);

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
    >
      <div className="relative min-w-[240px] flex-1">
        <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="搜索门店名称、城市、商圈或联系人..."
          className="pl-9"
        />
      </div>

      <div className="w-44">
        <Select
          value={industry}
          onChange={(e) => {
            const val = e.target.value;
            setIndustry(val);
            applyFilters(search, val, status);
          }}
          aria-label="按行业筛选"
        >
          <option value="">全部行业</option>
          {INDUSTRY_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </Select>
      </div>

      <div className="w-36">
        <Select
          value={status}
          onChange={(e) => {
            const val = e.target.value;
            setStatus(val);
            applyFilters(search, industry, val);
          }}
          aria-label="按状态筛选"
        >
          <option value="">全部状态</option>
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </Select>
      </div>

      <Button type="submit" variant="secondary">
        筛选
      </Button>

      {hasFilters ? (
        <Button type="button" variant="ghost" onClick={handleReset}>
          <RotateCcw className="h-3.5 w-3.5" />
          <span>重置</span>
        </Button>
      ) : null}
    </form>
  );
}
