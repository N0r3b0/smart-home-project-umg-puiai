/** Shape used to seed/register a device in the database. */
export interface RegisterDeviceDto {
  name: string;
  ieeeAddress: string;
  type: string;
  state?: string;
}
