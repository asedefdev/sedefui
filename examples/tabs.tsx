import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/sedef/ui/tabs"

export function TabsExample() {
  return (
    <Tabs defaultValue="content" className="w-full max-w-sm">
      <TabsList aria-label="Pricing page">
        <TabsTrigger value="content">Content</TabsTrigger>
        <TabsTrigger value="settings">Settings</TabsTrigger>
        <TabsTrigger value="history">History</TabsTrigger>
      </TabsList>
      <TabsContent value="content">Two plans are visible to everyone.</TabsContent>
      <TabsContent value="settings">Search engines may list this page.</TabsContent>
      <TabsContent value="history">Last changed by Ada Lovelace on 12 December.</TabsContent>
    </Tabs>
  )
}
