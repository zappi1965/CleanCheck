import { serviceObjects } from "./demo-data";

export function resolveQrToken(token: string) {
  return serviceObjects.find((object) => object.qrCodeToken === token || object.id === token);
}

export function buildQrPayload(objectId: string) {
  const object = serviceObjects.find((item) => item.id === objectId);
  return object ? `${object.qrCodeToken}` : "cc_demo_unknown";
}

export function canEmployeeAccessObject(employeeId: string, objectId: string) {
  // MVP demo: assigned employee can access all SauberNord demo objects.
  return employeeId === "u-employee" || objectId.startsWith("obj-");
}
