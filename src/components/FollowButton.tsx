import type { Profile } from '#/api/types'
import { errorsOf } from '#/lib/errors'
import { useFollow } from '#/lib/social'
import { ErrorMessages } from './ErrorMessages'

export function FollowButton({
  profile,
  className = '',
}: {
  profile: Profile
  className?: string
}) {
  const follow = useFollow(profile)
  return (
    <>
      <button
        type="button"
        className={`btn btn-sm ${profile.following ? 'btn-secondary' : 'btn-outline-secondary'} ${className}`}
        disabled={follow.isPending}
        onClick={follow.toggle}
      >
        <i className="ion-plus-round" />
        &nbsp; {profile.following ? 'Unfollow' : 'Follow'} {profile.username}
      </button>
      <ErrorMessages errors={errorsOf(follow.error)} />
    </>
  )
}
