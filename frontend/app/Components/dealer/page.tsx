'use client';
import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, Dispatch, SetStateAction } from 'react';
import {
  buy,
  canBuy,
  countOf,
  describeItem,
  getDealer,
  groupItems,
  itemKey,
  moveItem,
} from '@/app/utils/dealer/page';
import type { Deal, Trade, Zone } from '@/app/utils/dealer/page';

type DealerProps = {
  dealerId: number;
  items: string[];
  setItems: Dispatch<SetStateAction<string[]>>;
  stock: string[];
  setStock: Dispatch<SetStateAction<string[]>>;
  onClose: () => void;
};

const rootStyle: CSSProperties = {
  display: 'flex',
  gap: 16,
  padding: 24,
  width: '88%',
  height: '78%',
  background: 'rgba(10, 12, 16, 0.88)',
  backdropFilter: 'blur(20px)',
  WebkitBackdropFilter: 'blur(20px)',
  border: '1px solid rgba(255, 106, 0, 0.2)',
  borderRadius: 14,
  boxShadow: '0 20px 60px rgba(0, 0, 0, 0.7), inset 0 1px 0 rgba(255, 255, 255, 0.05)',
  color: 'rgba(255, 255, 255, 0.9)',
  fontFamily: "Consolas, 'Courier New', monospace",
  fontSize: 13,
  boxSizing: 'border-box',
};

const colStyle = (grow: number): CSSProperties => ({
  flex: grow,
  minWidth: 0,
  overflowY: 'auto',
  display: 'flex',
  flexDirection: 'column',
  gap: 12,
  paddingRight: 4,
});

const gridStyle: CSSProperties = { display: 'flex', flexWrap: 'wrap', gap: 8 };

const headStyle: CSSProperties = {
  fontSize: 13,
  fontWeight: 700,
  letterSpacing: '0.14em',
  textTransform: 'uppercase',
  color: '#ff6a00',
  borderBottom: '1px solid rgba(255, 106, 0, 0.25)',
  paddingBottom: 6,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
};

const dealStyle: CSSProperties = {
  border: '1px solid rgba(255, 255, 255, 0.1)',
  background: 'rgba(255, 255, 255, 0.02)',
  borderRadius: 10,
  padding: 10,
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: 8,
  transition: 'border-color 0.2s, background 0.2s',
};

function Tile({
  item,
  badge,
  ok,
  small,
  onClick,
}: {
  item: string;
  badge?: string;
  ok?: boolean;
  small?: boolean;
  onClick?: () => void;
}) {
  const { name, img } = describeItem(item);
  const box = small ? 58 : 80;
  const pic = small ? 28 : 42;
  return (
    <button
      onClick={onClick}
      title={name}
      style={{
        width: box,
        minHeight: box,
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 3,
        padding: small ? 3 : 6,
        background: ok ? 'rgba(46, 204, 113, 0.08)' : 'rgba(255, 255, 255, 0.04)',
        border: `1px solid ${ok ? '#2ecc71' : 'rgba(255, 255, 255, 0.12)'}`,
        borderRadius: 8,
        color: 'rgba(255, 255, 255, 0.85)',
        fontFamily: 'inherit',
        fontSize: small ? 10 : 11,
        lineHeight: 1.1,
        cursor: onClick ? 'pointer' : 'default',
        transition: 'all 0.18s ease',
      }}
      onMouseEnter={(e) => {
        if (onClick) {
          e.currentTarget.style.borderColor = '#ff6a00';
          e.currentTarget.style.transform = 'translateY(-2px)';
        }
      }}
      onMouseLeave={(e) => {
        if (onClick) {
          e.currentTarget.style.borderColor = ok ? '#2ecc71' : 'rgba(255, 255, 255, 0.12)';
          e.currentTarget.style.transform = 'translateY(0)';
        }
      }}
    >
      {img && <img src={img} alt={name} style={{ width: pic, height: pic, objectFit: 'contain' }} />}
      <span style={{ maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{name}</span>
      {badge && (
        <span style={{
          color: ok ? '#2ecc71' : 'rgba(255, 255, 255, 0.5)',
          fontSize: 9,
          fontWeight: 700,
        }}>{badge}</span>
      )}
    </button>
  );
}

export default function Dealer({ dealerId, items, setItems, stock, setStock, onClose }: DealerProps) {
  const dealer = getDealer(dealerId);
  const [resource, setResource] = useState<string[]>([]);

  const resourceRef = useRef<string[]>([]);
  resourceRef.current = resource;
  useEffect(
    () => () => {
      if (resourceRef.current.length) setItems((s) => [...s, ...resourceRef.current]);
    },
    [setItems],
  );

  const trade: Trade = { inventory: items, dealer: stock, resource };

  const apply = (next: Trade) => {
    setItems(next.inventory);
    setStock(next.dealer);
    setResource(next.resource);
  };

  const move = (from: Zone, to: Zone, key: string) => apply(moveItem(trade, from, to, key));

  const onBuy = (deal: Deal) => {
    const next = buy(trade, deal);
    if (next) apply(next);
  };

  return (
    <div id="npc-list-container" style={rootStyle}>
      {/* Player Inventory */}
      <section style={colStyle(1)}>
        <div style={headStyle}>
          <span>YOUR ITEMS</span>
          <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.4)' }}>{items.length} items</span>
        </div>
        <div style={gridStyle}>
          {items.length === 0 && <span style={{ color: 'rgba(255,255,255,0.3)', padding: '12px 0' }}>No items</span>}
          {groupItems(items).map(([key, n]) => (
            <Tile key={key} item={key} badge={`x${n}`} onClick={() => move('inventory', 'resource', key)} />
          ))}
        </div>
        <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)', marginTop: 'auto' }}>Click item to offer as payment</span>
      </section>

      {/* Dealer Deals & Stock */}
      <section style={colStyle(2.1)}>
        <div style={headStyle}>
          <span>{dealer.name.toUpperCase()}</span>
          <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.4)' }}>Available Trades</span>
        </div>
        {dealer.deals.map((deal) => {
          const resultKey = itemKey(deal.result);
          const inStock = countOf(stock, resultKey);
          const can = canBuy(trade, deal);
          return (
            <div key={deal.label} style={dealStyle}>
              <span style={{ fontWeight: 700, width: 18, textAlign: 'center', color: '#ff6a00' }}>#{deal.label}</span>
              <Tile small item={resultKey} badge={`x${inStock}`} ok={inStock > 0} />
              <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: 14 }}>⟵</span>
              {deal.cost.map(({ id, qty }) => {
                const key = itemKey(id);
                const staged = countOf(resource, key);
                return (
                  <Tile
                    key={id}
                    small
                    item={key}
                    badge={`${staged}/${qty}`}
                    ok={staged >= qty}
                    onClick={() => move('inventory', 'resource', key)}
                  />
                );
              })}
              <button
                disabled={!can}
                onClick={() => onBuy(deal)}
                style={{
                  marginLeft: 'auto',
                  padding: '7px 16px',
                  fontFamily: 'inherit',
                  fontSize: 12,
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  color: can ? '#000' : 'rgba(255,255,255,0.25)',
                  background: can ? '#ff6a00' : 'rgba(255,255,255,0.06)',
                  border: 'none',
                  borderRadius: 6,
                  cursor: can ? 'pointer' : 'not-allowed',
                  boxShadow: can ? '0 0 14px rgba(255,106,0,0.3)' : 'none',
                  transition: 'all 0.2s',
                }}
              >
                BUY
              </button>
            </div>
          );
        })}
        <div style={{ ...headStyle, marginTop: 8 }}>
          <span>DEALER STOCK</span>
        </div>
        <div style={gridStyle}>
          {stock.length === 0 && <span style={{ color: 'rgba(255,255,255,0.3)' }}>Sold out</span>}
          {groupItems(stock).map(([key, n]) => (
            <Tile key={key} small item={key} badge={`x${n}`} />
          ))}
        </div>
      </section>

      {/* Staged Payment / Resource */}
      <section style={colStyle(1)}>
        <div style={headStyle}>
          <span>PAYMENT TRAY</span>
        </div>
        <div style={gridStyle}>
          {resource.length === 0 && <span style={{ color: 'rgba(255,255,255,0.3)', padding: '12px 0' }}>None staged</span>}
          {groupItems(resource).map(([key, n]) => (
            <Tile key={key} item={key} badge={`x${n}`} onClick={() => move('resource', 'inventory', key)} />
          ))}
        </div>
        <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)', marginTop: 'auto' }}>Click item to take it back</span>
        <button
          onClick={onClose}
          style={{
            padding: '10px 14px',
            fontFamily: 'inherit',
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: '0.1em',
            color: 'rgba(255,255,255,0.7)',
            background: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.12)',
            borderRadius: 6,
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(255,255,255,0.12)';
            e.currentTarget.style.color = '#fff';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(255,255,255,0.06)';
            e.currentTarget.style.color = 'rgba(255,255,255,0.7)';
          }}
        >
          CLOSE [E]
        </button>
      </section>
    </div>
  );
}
