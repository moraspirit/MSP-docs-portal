import { AuthTag } from './auth-tag'

/** Bottom-left block for /login and /not-member: tag, headline, one line. */
export function AuthBottomLeft({
  headline,
  line
}: {
  headline: string
  line: string
}) {
  return (
    <>
      <AuthTag />
      <h2 className="mt-5 font-display text-[44px] font-bold leading-[1.15]">
        {headline}
      </h2>
      <p className="mt-3 text-[15px] text-[#DCE3FF]">{line}</p>
    </>
  )
}
