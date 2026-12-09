'use client'

import { DeleteGroupNotice } from '@/app/groups/[groupId]/delete-group-notice'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { useToast } from '@/components/ui/use-toast'
import { trpc } from '@/trpc/client'
import { useTranslations } from 'next-intl'
import { PropsWithChildren, useEffect } from 'react'
import { CurrentGroupProvider } from './current-group-context'
import { GroupHeader } from './group-header'
import { SaveGroupLocally } from './save-recent-group'

export function GroupLayoutClient({
  groupId,
  children,
}: PropsWithChildren<{ groupId: string }>) {
  const { data, isLoading } = trpc.groups.get.useQuery({ groupId })
  const t = useTranslations('Groups.NotFound')
  const tClosed = useTranslations('ClosedGroupBanner')
  const { toast } = useToast()

  useEffect(() => {
    if (data && !data.group) {
      toast({
        description: t('text'),
        variant: 'destructive',
      })
    }
  }, [data])

  const props =
    isLoading || !data?.group
      ? { isLoading: true as const, groupId, group: undefined }
      : { isLoading: false as const, groupId, group: data.group }

  if (isLoading) {
    return (
      <CurrentGroupProvider {...props}>
        <GroupHeader />
        {children}
      </CurrentGroupProvider>
    )
  }

  return (
    <CurrentGroupProvider {...props}>
      <GroupHeader />
      {props.group?.isClosed && (
        <Alert className="mb-4 border-amber-600 bg-amber-50 text-amber-950 dark:bg-amber-950 dark:text-amber-50">
          <AlertTitle>{tClosed('title')}</AlertTitle>
          <AlertDescription>{tClosed('description')}</AlertDescription>
        </Alert>
      )}
      <DeleteGroupNotice />
      {children}
      <SaveGroupLocally />
    </CurrentGroupProvider>
  )
}
