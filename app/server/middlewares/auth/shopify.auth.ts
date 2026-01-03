import prisma from "~/db.server";


export async function getOfflineAccessToken(shop: string) {
    const session = await prisma.session.findFirst({
      where: {
        shop,
        isOnline: false,
      },
    });
  
    if (!session?.accessToken) {
      throw new Error(
        `Không tìm thấy offline session cho shop ${shop}. Hãy mở lại app để tái xác thực.`,
      );
    }
  
    return session.accessToken;
  }
