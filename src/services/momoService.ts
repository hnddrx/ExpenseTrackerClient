import { httpClient } from "../api/httpClient";
import type { MomoChatRequest, MomoChatResponse } from "../types/momo";

export const momoService = {
  async chat(request: MomoChatRequest, signal?: AbortSignal) {
    const { data } = await httpClient.post<MomoChatResponse>(
      "/Momo/chat",
      request,
      { signal }
    );

    return data;
  }
};
