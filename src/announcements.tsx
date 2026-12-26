import { useLayoutEffect, useRef } from 'react'
import { data, fa, type Account } from './model'
import { Art, Head, Row, useApp } from './ui'

type Campaign = (typeof data.announcements)[number]

export function unreadAnnouncements(a: Account) {
  return data.announcements.filter((item) => item.unread && !a.readAnnouncements.includes(item.id))
}

function useInbox() {
  const { a, save, go } = useApp()
  const unread = unreadAnnouncements(a)
  function read(items: Campaign[]) {
    save({ readAnnouncements: [...a.readAnnouncements, ...items.map((item) => item.id)] })
  }
  function visit(item: Campaign) {
    if (unread.includes(item)) read([item])
    go('announcement', item.id)
  }
  return { unread, visit, readAll: () => read(unread) }
}

export function pendingPopup(a: Account, page: string) {
  const item = data.announcements.find((entry) => entry.popup?.tabs.includes(page))
  return a.alerts &&
    item &&
    !a.dismissedAnnouncements.includes(item.id) &&
    !a.readAnnouncements.includes(item.id)
    ? item
    : undefined
}

export function AnnouncementPopup() {
  const { a, save, route } = useApp()
  const { visit } = useInbox()
  const dialog = useRef<HTMLDialogElement>(null)
  const item = pendingPopup(a, route.page)
  useLayoutEffect(() => {
    const node = dialog.current
    node?.showModal()
    return () => node?.close()
  }, [item])
  if (!item?.popup) return null

  const dismiss = () => {
    save({ dismissedAnnouncements: [...a.dismissedAnnouncements, item.id] })
  }
  return (
    <dialog
      className="announcement-popup"
      ref={dialog}
      aria-labelledby="announcement-heading"
      aria-describedby="announcement-summary"
      onCancel={dismiss}
      onClick={(event) => {
        if (event.target === event.currentTarget) dismiss()
      }}
    >
      <article>
        <div className="announcement-art">
          <Art name={item.image} />
        </div>
        <button className="announcement-close" aria-label="بستن" onClick={dismiss}>
          <Art name="noticeClose" />
        </button>
        <h2 id="announcement-heading">{item.title}</h2>
        <p id="announcement-summary">{item.popup.text}</p>
        <button className="primary" onClick={() => visit(item)}>
          {item.popup.button}
          <Art name="noticeArrow" />
        </button>
        <button className="announcement-later" onClick={dismiss}>
          بعداً می‌خونم
        </button>
      </article>
    </dialog>
  )
}

export function InboxEntry() {
  const { a, go } = useApp()
  const count = unreadAnnouncements(a).length
  return (
    <button className="inbox-entry" onClick={() => go('inbox')}>
      <span className="circle">
        <Art name="inbox" />
      </span>
      <span className="grow">
        <b>پیام‌های بلو</b>
        <small>خبرها و پیشنهادهای تازه</small>
      </span>
      {count > 0 && (
        <b className="inbox-count" aria-label={fa(count) + ' پیام خوانده‌نشده'}>
          {fa(count)}
        </b>
      )}
      <Art name="inboxChevron" />
    </button>
  )
}

export function Inbox() {
  const { unread, visit, readAll } = useInbox()
  return (
    <>
      <Head title="پیام‌های بلو" />
      <div className="between inbox-status">
        <b aria-live="polite">
          {unread.length ? fa(unread.length) + ' پیام خوانده‌نشده' : 'همهٔ پیام‌ها رو خوندی'}
        </b>
        {unread.length > 0 && (
          <button className="link" onClick={readAll}>
            خواندن همه
          </button>
        )}
      </div>
      {data.announcements.map((item) => (
        <button
          className="inbox-item"
          key={item.id}
          onClick={() => visit(item)}
          data-unread={unread.includes(item)}
        >
          <span className="inbox-thumb">
            <Art name={item.image} className={item.image} />
          </span>
          {unread.includes(item) && <Art name="noticeDot" className="unread-dot" alt="خوانده‌نشده" />}
          <span className="grow">
            <b>{item.title}</b>
            <small>{item.summary}</small>
            <span className="between">
              {item.date}
              <Art name="noticeChevron" />
            </span>
          </span>
        </button>
      ))}
    </>
  )
}

function useAnnouncement() {
  const { route } = useApp()
  return data.announcements.find((item) => item.id === route.param)!
}

export function Announcement() {
  const item = useAnnouncement()
  const { ask, go, open } = useApp()
  function action() {
    if (item.question) ask(item.question)
    else if (item.store) open('storeInfo', item.store)
    else if (item.plan) go('tier', item.plan)
    else if (item.options) open('announcementOptions')
  }
  return (
    <>
      <Head title="پیام بلو" />
      <article>
        <Art name={item.image} />
        <small>{item.date}</small>
        <h2>{item.title}</h2>
        <p>{item.body}</p>
        {item.steps && (
          <>
            <h3>{item.heading}</h3>
            <ol>
              {item.steps.map((step, i) => (
                <li key={step}>
                  <b aria-hidden>{fa(i + 1)}</b>
                  {step}
                </li>
              ))}
            </ol>
          </>
        )}
        {item.note && <p className="announcement-note">{item.note}</p>}
      </article>
      <button className="primary" onClick={action}>
        {item.button}
      </button>
    </>
  )
}

export function AnnouncementOptions() {
  const item = useAnnouncement()
  return (
    <>
      <h1>{item.button}</h1>
      {item.options?.map(([title, sub]) => (
        <Row key={title} icon={item.image} title={title} sub={sub} />
      ))}
    </>
  )
}
