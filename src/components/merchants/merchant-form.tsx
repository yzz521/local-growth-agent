"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  IndustryCategory,
  MerchantStatus,
  PriceTier,
} from "@prisma/client";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  INDUSTRY_OPTIONS,
  PRICE_TIER_OPTIONS,
  STATUS_OPTIONS,
  type MerchantRecord,
} from "@/modules/merchant/types";

interface MerchantFormProps {
  mode: "create" | "edit";
  initialData?: MerchantRecord;
}

interface ApiErrorPayload {
  success: false;
  error: {
    message: string;
    details?: Record<string, string[]>;
  };
}

interface ApiSuccessPayload {
  success: true;
  data: MerchantRecord;
}

export function MerchantForm({ mode, initialData }: MerchantFormProps) {
  const router = useRouter();
  const [name, setName] = useState(initialData?.name ?? "");
  const [industry, setIndustry] = useState<IndustryCategory>(
    initialData?.industry ?? IndustryCategory.BEAUTY_SALON,
  );
  const [status, setStatus] = useState<MerchantStatus>(
    initialData?.status ?? MerchantStatus.ACTIVE,
  );
  const [priceTier, setPriceTier] = useState<PriceTier>(
    initialData?.priceTier ?? PriceTier.MID_RANGE,
  );
  const [city, setCity] = useState(initialData?.city ?? "");
  const [district, setDistrict] = useState(initialData?.district ?? "");
  const [address, setAddress] = useState(initialData?.address ?? "");
  const [contactName, setContactName] = useState(
    initialData?.contactName ?? "",
  );
  const [contactPhone, setContactPhone] = useState(
    initialData?.contactPhone ?? "",
  );
  const [businessHours, setBusinessHours] = useState(
    initialData?.businessHours ?? "",
  );
  const [coreServicesText, setCoreServicesText] = useState(
    initialData?.coreServices.join("、") ?? "",
  );
  const [targetAudience, setTargetAudience] = useState(
    initialData?.targetAudience ?? "",
  );
  const [brandTone, setBrandTone] = useState(initialData?.brandTone ?? "");
  const [notes, setNotes] = useState(initialData?.notes ?? "");

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setFieldErrors({});
    setIsSubmitting(true);

    const coreServices = coreServicesText
      .split(/[,，、\n]+/)
      .map((item) => item.trim())
      .filter(Boolean);

    const payload = {
      name,
      industry,
      status,
      priceTier,
      city,
      district,
      address,
      contactName,
      contactPhone,
      businessHours,
      coreServices,
      targetAudience,
      brandTone,
      notes,
    };

    try {
      const endpoint =
        mode === "create"
          ? "/api/merchants"
          : `/api/merchants/${initialData?.id}`;
      const method = mode === "create" ? "POST" : "PATCH";

      const response = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const body = (await response.json()) as
        | ApiSuccessPayload
        | ApiErrorPayload;

      if (!response.ok || !body.success) {
        const errBody = body as ApiErrorPayload;
        setErrorMessage(errBody.error?.message ?? "保存商家资料失败");
        if (errBody.error?.details) {
          setFieldErrors(errBody.error.details);
        }
        return;
      }

      router.push(`/merchants/${body.data.id}`);
      router.refresh();
    } catch {
      setErrorMessage("网络请求异常，请稍后重试");
    } finally {
      setIsSubmitting(false);
    }
  }

  const cancelHref =
    mode === "edit" && initialData
      ? `/merchants/${initialData.id}`
      : "/merchants";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {errorMessage ? <Alert variant="error">{errorMessage}</Alert> : null}

      <Card>
        <CardHeader>
          <CardTitle>基础档案信息</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="space-y-1.5 md:col-span-2">
            <Label htmlFor="name">
              门店名称 <span className="text-red-500">*</span>
            </Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="例如：素颜肌密皮肤管理中心（静安店）"
              required
            />
            {fieldErrors.name ? (
              <p className="text-xs text-red-600">{fieldErrors.name[0]}</p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="industry">所属行业</Label>
            <Select
              id="industry"
              value={industry}
              onChange={(e) => setIndustry(e.target.value as IndustryCategory)}
            >
              {INDUSTRY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="priceTier">客单价定位</Label>
            <Select
              id="priceTier"
              value={priceTier}
              onChange={(e) => setPriceTier(e.target.value as PriceTier)}
            >
              {PRICE_TIER_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="city">
              所在城市 <span className="text-red-500">*</span>
            </Label>
            <Input
              id="city"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="例如：上海"
              required
            />
            {fieldErrors.city ? (
              <p className="text-xs text-red-600">{fieldErrors.city[0]}</p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="district">所在商圈 / 区域</Label>
            <Input
              id="district"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              placeholder="例如：静安寺商圈"
            />
          </div>

          <div className="space-y-1.5 md:col-span-2">
            <Label htmlFor="address">门店详细地址</Label>
            <Input
              id="address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="例如：南京西路 1688 号 3 楼 302 室"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="status">运营状态</Label>
            <Select
              id="status"
              value={status}
              onChange={(e) => setStatus(e.target.value as MerchantStatus)}
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="businessHours">营业时间</Label>
            <Input
              id="businessHours"
              value={businessHours}
              onChange={(e) => setBusinessHours(e.target.value)}
              placeholder="例如：周一至周日 10:00 - 21:30"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>联系与经营定位</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="contactName">门店联系人</Label>
            <Input
              id="contactName"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              placeholder="例如：林店长"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="contactPhone">联系电话</Label>
            <Input
              id="contactPhone"
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              placeholder="例如：138-0000-0000"
            />
            {fieldErrors.contactPhone ? (
              <p className="text-xs text-red-600">
                {fieldErrors.contactPhone[0]}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5 md:col-span-2">
            <Label htmlFor="coreServices">主营项目 / 特色服务</Label>
            <Input
              id="coreServices"
              value={coreServicesText}
              onChange={(e) => setCoreServicesText(e.target.value)}
              placeholder="使用顿号或逗号分隔，例如：超微小气泡、光子嫩肤、肩颈精油 SPA"
            />
            <p className="text-xs text-slate-500">
              多个项目请用逗号（,）或顿号（、）分隔
            </p>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="targetAudience">目标客群</Label>
            <Input
              id="targetAudience"
              value={targetAudience}
              onChange={(e) => setTargetAudience(e.target.value)}
              placeholder="例如：25-38 岁周边白领女性，关注抗初老与午间护肤"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="brandTone">品牌调性</Label>
            <Input
              id="brandTone"
              value={brandTone}
              onChange={(e) => setBrandTone(e.target.value)}
              placeholder="例如：专业克制、日式极简、无隐形推销"
            />
          </div>

          <div className="space-y-1.5 md:col-span-2">
            <Label htmlFor="notes">运营备注</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="记录合作周期、推广重点平台（大众点评 / 小红书 / 抖音）、注意事项等"
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center justify-end gap-3">
        <Link href={cancelHref}>
          <Button type="button" variant="outline" disabled={isSubmitting}>
            取消
          </Button>
        </Link>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? "保存中..."
            : mode === "create"
              ? "创建商家档案"
              : "保存修改"}
        </Button>
      </div>
    </form>
  );
}
