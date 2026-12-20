import { API_PREFIX, createHandler } from './host/routes.js'
import { Library } from './host/books.js'

/** 需要宿主 Web 服务器的路由座席。 */
export const inject = ['webServer']

export function apply(ctx, config) {
  // 书库在插件启用期间常驻内存，段落解析结果跟着 Library 一起缓存
  const library = new Library(config)
  ctx.effect(() => {
    // auth:'required'：宿主在进 handler 之前完成所有者校验，
    // 只有已认证的页面能读写本地书库。
    const dispose = ctx.webServer.register({
      kind: 'prefix',
      path: API_PREFIX,
      auth: 'required',
      handler: createHandler(library),
    })
    return () => {
      dispose()
      library.dispose()
    }
  })
}
