import { useState, useRef, useEffect, useLayoutEffect } from 'react'
import { Art, Status } from './ui'
import { digits, fa } from './model'
import './login.css'

export function Login({ login }: { login: (phone: string) => void }) {
  const [step, setStep] = useState<'phone' | 'code' | 'success'>('phone')
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [error, setError] = useState(false)
  const [deadline, setDeadline] = useState(0)
  const [seconds, setSeconds] = useState(0)
  const field = useRef<HTMLInputElement>(null)
  const first = step === 'phone',
    done = step === 'success',
    expired = step === 'code' && seconds === 0

  useEffect(() => {
    if (step !== 'code' || !seconds) return
    const timer = setInterval(
      () => setSeconds(Math.max(0, Math.ceil((deadline - Date.now()) / 1000))),
      250,
    )
    return () => clearInterval(timer)
  }, [step, deadline, expired])
  useLayoutEffect(() => {
    if (!done && !expired && deadline) field.current?.focus()
  }, [step, expired, deadline])
  function send() {
    setOtp('')
    setError(false)
    setDeadline(Date.now() + 45000)
    setSeconds(45)
    setStep('code')
  }
  function submit() {
    if (done) return login(digits(phone))
    if (first || expired) return send()
    if (Date.now() >= deadline) {
      setSeconds(0)
      return
    }
    if (otp === '111111') setStep('success')
    else {
      setError(true)
      field.current?.focus()
      field.current?.select()
    }
  }
  const edit = () => setStep('phone')
  const message = expired
    ? 'زمان استفاده از کد تموم شد.'
    : error
      ? 'کد اشتباهه. دوباره امتحان کن.'
      : otp.length === 6
        ? 'کد وارد شد'
        : 'ارسال مجدد کد تا ' + fa('00:' + String(seconds).padStart(2, '0'))
  return (
    <div className="login scroller">
      <Status />
      <header>
        <Art name="logoBlue" alt="بلو" />
        {!done && (!first || phone) && (
          <button
            className="circle"
            aria-label="بازگشت"
            onClick={() => (first ? setPhone('') : edit())}
          >
            <Art name="back" />
          </button>
        )}
      </header>
      <div className="login-art" key={`art-${step}`}>
        <Art name={first ? 'loginWallet' : done ? 'loginSuccess' : 'loginCode'} />
      </div>
      <form
        key={step}
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        <h1>{first ? 'ورود یا ثبت‌نام' : done ? 'خوش اومدی!' : 'کد تأیید رو وارد کن'}</h1>
        <p>
          {first ? (
            'برای شروع، شماره موبایلت رو وارد کن.'
          ) : done ? (
            'شماره موبایلت تأیید شد.'
          ) : (
            <>
              کد ۶ رقمی برای <bdi dir="ltr">{fa(phone)}</bdi> رو وارد کن.
            </>
          )}
        </p>
        {first ? (
          <label className="mobile-field">
            شماره موبایل
            <input
              ref={field}
              type="tel"
              dir="ltr"
              autoComplete="off"
              placeholder="۰۹۱۲ ۰۰۰ ۰۰۰۰"
              value={fa(phone)}
              onChange={(e) => setPhone(e.target.value.replace(/[^\d٠-٩۰-۹+ ()-]/g, '').slice(0, 28))}
            />
          </label>
        ) : (
          !done && (
            <>
              <button type="button" className="edit-phone" onClick={edit}>
                ویرایش شماره
              </button>
              <label className={'otp ' + (error && !expired ? 'error' : '')} dir="ltr">
                {Array.from({ length: 6 }, (_, i) => (
                  <span key={i} className={otp.length === i ? 'next' : ''}>
                    {expired ? '' : fa(otp[i] || '')}
                  </span>
                ))}
                <input
                  aria-label="کد تأیید"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  ref={field}
                  disabled={expired}
                  value={otp}
                  onChange={(e) => {
                    setError(false)
                    setOtp(digits(e.target.value).slice(0, 6))
                  }}
                  onFocus={(e) => {
                    if (error) e.target.select()
                  }}
                />
              </label>
              <p className="code-status" role={error || expired ? 'alert' : undefined}>
                {message}
              </p>
            </>
          )
        )}
        <button
          className="primary"
          type="submit"
          disabled={first ? !digits(phone) : !done && !expired && otp.length !== 6}
        >
          {first
            ? 'دریافت کد تأیید'
            : done
              ? 'ورود به بلو'
              : expired
                ? 'ارسال مجدد کد'
                : 'تأیید و ورود'}
        </button>
        {!done && (
          <small>
            {first ? (
              'نسخه نمایشی · با هر شماره‌ای امتحان کن. پیامکی ارسال نمی‌شه.'
            ) : (
              <>
                کد آزمایشی <b dir="ltr">111111</b>
              </>
            )}
          </small>
        )}
      </form>
    </div>
  )
}
