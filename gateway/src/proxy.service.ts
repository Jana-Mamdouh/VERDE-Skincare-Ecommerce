import { HttpException, Injectable } from '@nestjs/common';

@Injectable()
export class ProxyService {
  // يرسل الطلب إلى الخدمة المناسبة ويُرجع نفس الرد (أو نفس رمز الخطأ)
  async forward(
    baseUrl: string,
    path: string,
    method: string,
    body?: any,
    extraHeaders: Record<string, string> = {},
  ) {
    let res: Response;
    try {
      res = await fetch(`${baseUrl}${path}`, {
        method,
        signal: AbortSignal.timeout(10000),
        headers: { 'Content-Type': 'application/json', ...extraHeaders },
        body: body && method !== 'GET' && method !== 'DELETE' ? JSON.stringify(body) : undefined,
      });
    } catch {
      throw new HttpException('Service unavailable', 503);
    }
    const text = await res.text();
    const data = text ? safeJson(text) : null;
    if (!res.ok) throw new HttpException(data ?? 'Request failed', res.status);
    return data;
  }
}

function safeJson(text: string) {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}
