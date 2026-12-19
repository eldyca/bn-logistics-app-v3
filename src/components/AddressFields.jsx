import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { COUNTRIES, statesFor, citiesFor } from '../lib/geo'
import { placesEnabled, attachAutocomplete } from '../lib/places'

export default function AddressFields({ value, onField, idPrefix }) {
  const { t, i18n } = useTranslation()
  const addrRef = useRef(null)
  const [manualCity, setManualCity] = useState(false)

  const vietnamese = i18n.language?.startsWith('vi')

  const states = statesFor(value.country)

  const groups = (states.length ? states : ['']).map((state) => ({
    state,
    cities: citiesFor(value.country, state),
  })).filter((group) => group.cities.length > 0)

  const allCities = groups.flatMap((group) =>
    group.cities.map((city) => ({
      city,
      state: group.state,
    }))
  )

  const cityKey = JSON.stringify([
    value.state || '',
    value.city || '',
  ])

  const hasCurrentCity = allCities.some(
    (item) =>
      item.city === value.city &&
      item.state === (value.state || '')
  )

  useEffect(() => {
    let cleanup = () => {}
    let disposed = false

    if (placesEnabled && addrRef.current) {
      attachAutocomplete(addrRef.current, (p) => {
        const full =
          [p.streetNumber, p.route]
            .filter(Boolean)
            .join(' ') || p.formatted

        onField('addr', full)

        if (p.country) onField('country', p.country)
        if (p.state) onField('state', p.state)
        if (p.city) onField('city', p.city)
        if (p.zip) onField('zip', p.zip)

        setManualCity(false)
      }).then((fn) => {
        if (disposed) {
          if (typeof fn === 'function') fn()
        } else if (typeof fn === 'function') {
          cleanup = fn
        }
      })
    }

    return () => {
      disposed = true
      cleanup()
    }
  }, [])

  return (
    <>
      {/* DIA CHI */}
      <div className="field full">
        <label>
          {t('order.address')} <span className="r">*</span>
        </label>

        <input
          ref={addrRef}
          value={value.addr || ''}
          onChange={(e) =>
            onField('addr', e.target.value)
          }
          placeholder={
            placesEnabled
              ? t('common.typeToSearch')
              : ''
          }
        />
      </div>

      {/* THANH PHO VA BANG/TINH */}
      <div className="grid" style={{ marginTop: 12 }}>

        <div className="field tight">
          <label>{t('order.city')}</label>

          {allCities.length > 0 ? (
            <>
              <select
                id={`${idPrefix || 'a'}-city`}
                value={
                  manualCity
                    ? '__manual__'
                    : value.city
                      ? cityKey
                      : ''
                }
                onChange={(e) => {
                  const selected = e.target.value

                  if (selected === '__manual__') {
                    setManualCity(true)
                    return
                  }

                  setManualCity(false)

                  if (!selected) {
                    onField('city', '')
                    return
                  }

                  const [state, city] =
                    JSON.parse(selected)

                  onField('state', state)
                  onField('city', city)
                }}
                style={{
                  width: '100%',
                  minWidth: 0,
                }}
              >
                <option value="">
                  {t('common.selectCity')}
                </option>

                {value.city && !hasCurrentCity && (
                  <option value={cityKey}>
                    {value.city}
                  </option>
                )}

                {groups.map((group) => (
                  <optgroup
                    key={group.state || value.country}
                    label={group.state || value.country}
                  >
                    {group.cities.map((city) => (
                      <option
                        key={city}
                        value={JSON.stringify([
                          group.state,
                          city,
                        ])}
                      >
                        {city}
                      </option>
                    ))}
                  </optgroup>
                ))}

                <option value="__manual__">
                  {vietnamese
                    ? 'Nhập thành phố khác'
                    : 'Enter another city'}
                </option>
              </select>

              {manualCity && (
                <input
                  style={{ marginTop: 8 }}
                  value={value.city || ''}
                  onChange={(e) =>
                    onField('city', e.target.value)
                  }
                  placeholder={t('common.selectCity')}
                />
              )}
            </>
          ) : (
            <input
              value={value.city || ''}
              onChange={(e) =>
                onField('city', e.target.value)
              }
              placeholder={t('common.selectCity')}
            />
          )}
        </div>

        <div className="field tight">
          <label>{t('order.state')}</label>

          <select
            value={value.state || ''}
            onChange={(e) => {
              onField('state', e.target.value)
              onField('city', '')
              setManualCity(false)
            }}
            disabled={!states.length}
            style={{
              width: '100%',
              minWidth: 0,
            }}
          >
            <option value="">
              {t('common.selectState')}
            </option>

            {value.state &&
              !states.includes(value.state) && (
                <option value={value.state}>
                  {value.state}
                </option>
              )}

            {states.map((state) => (
              <option key={state} value={state}>
                {state}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* ZIP CODE VA QUOC GIA */}
      <div className="grid" style={{ marginTop: 12 }}>

        <div className="field tight">
          <label>{t('order.zip')}</label>

          <input
            value={value.zip || ''}
            onChange={(e) =>
              onField('zip', e.target.value)
            }
            autoComplete="postal-code"
          />
        </div>

        <div className="field tight">
          <label>{t('order.country')}</label>

          <select
            value={value.country || ''}
            onChange={(e) => {
              onField('country', e.target.value)
              onField('state', '')
              onField('city', '')
              setManualCity(false)
            }}
            style={{
              width: '100%',
              minWidth: 0,
            }}
          >
            <option value="">—</option>

            {COUNTRIES.map((country) => (
              <option
                key={country}
                value={country}
              >
                {country}
              </option>
            ))}
          </select>
        </div>
      </div>
    </>
  )
}
