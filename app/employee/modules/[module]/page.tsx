import { notFound } from "next/navigation";
import { MobileModuleFlow } from "@/components/platform-suite";
import { isModuleKey } from "@/lib/platform-modules";
export default async function Page({params}:{params:Promise<{module:string}>}){const {module}=await params;if(!isModuleKey(module))notFound();return <main className="min-h-screen bg-slate-100 px-4 py-6"><MobileModuleFlow moduleKey={module}/></main>}
