"use client";

import { useState } from "react";
import { Layers, Link2 } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { VideoAnalyzer } from "@/components/video-analyzer";
import { BatchAnalyzer } from "@/components/batch-analyzer";
import type { Dictionary } from "@/lib/i18n";

export function AnalyzerTabs({
  dict,
  locale,
}: {
  dict: Dictionary;
  locale: "en" | "ur";
}) {
  const [tab, setTab] = useState("single");

  return (
    <Tabs value={tab} onValueChange={setTab} className="items-center">
      <TabsList className="mx-auto grid w-full max-w-xs grid-cols-2 rounded-xl border border-border/70 bg-card/60 p-1">
        <TabsTrigger value="single" className="gap-1.5 rounded-lg text-xs font-semibold">
          <Link2 className="h-3.5 w-3.5" />
          {dict.analyzer.single}
        </TabsTrigger>
        <TabsTrigger value="batch" className="gap-1.5 rounded-lg text-xs font-semibold">
          <Layers className="h-3.5 w-3.5" />
          {dict.analyzer.batch}
        </TabsTrigger>
      </TabsList>

      <TabsContent value="single" className="mt-3 w-full">
        <VideoAnalyzer dict={dict} locale={locale} />
      </TabsContent>
      <TabsContent value="batch" className="mt-3 w-full">
        <BatchAnalyzer dict={dict} locale={locale} />
      </TabsContent>
    </Tabs>
  );
}
