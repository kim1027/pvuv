/**
 * 写剪贴板的唯一一处：嵌入代码块（`CodeSnippet`）与 UTM 生成器的「Copy link」（`ResultBox`）共用。
 *
 * 只回成败、不报提示：成功说什么由调用方定（「Copied. Paste it into your site’s <head>」「Link copied」），
 * 失败时调用方提示手动选中复制 —— 剪贴板在非安全上下文（http 的预览地址）或被浏览器拒绝时不可用，不能假装成功。
 */
export class Clipboard {
  /**
   * @param text 要复制的文字
   * @returns 写进去了为 true；剪贴板不可用或被拒为 false
   */
  static async write(text: string): Promise<boolean> {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      return false;
    }
  }
}
