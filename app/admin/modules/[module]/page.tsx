import { notFound } from "next/navigation";
import { DashboardShell, adminNav } from "@/components/app-shell";
import { ModuleWorkspace } from "@/components/platform-suite";
import { isModuleKey, moduleByKey } from "@/lib/platform-modules";
export default async function Page({params}:{params:Promise<{module:string}>}){const {module}=await params;if(!isModuleKey(module))notFound();const item=moduleByKey(module);return <DashboardShell title={item.name} subtitle={item.description} nav={adminNav} active="/admin/modules"><ModuleWorkspace moduleKey={module}/></DashboardShell>}
