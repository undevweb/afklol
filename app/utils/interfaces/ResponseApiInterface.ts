export default interface ResponseApiInterface {
  success: boolean;
  data?: any | null;
  error?: string;
  status?:number;
}
