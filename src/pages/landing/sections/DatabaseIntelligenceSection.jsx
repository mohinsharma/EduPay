import React, { useState } from 'react';
import { SectionReveal } from '../../../components/common/SectionReveal';
import { Database, Key, Shield, Check, GitCommit, ArrowRight, Code } from 'lucide-react';

const tables = [
  {
    id: 'students',
    name: 'STUDENTS',
    pk: 'student_id (VARCHAR)',
    keys: ['PK student_id', 'UNIQUE email', 'UNIQUE roll_no', 'NOT NULL name'],
    description: 'Core institutional registry containing student profiles, courses, and department allocations.'
  },
  {
    id: 'student_fees',
    name: 'STUDENT_FEES',
    pk: 'fee_id (VARCHAR)',
    keys: ['PK fee_id', 'FK student_id -> STUDENTS', 'CHECK total >= 0', 'NOT NULL payable_amount'],
    description: 'Relational mapping of semester fees, gross amounts, penalties, and balance states.'
  },
  {
    id: 'scholarships',
    name: 'SCHOLARSHIPS',
    pk: 'scholarship_id (VARCHAR)',
    keys: ['PK scholarship_id', 'FK student_id -> STUDENTS', 'CHECK percentage <= 100', 'NOT NULL grant_amount'],
    description: 'Merit and need-based endowments applied directly to student fee calculations.'
  },
  {
    id: 'payments',
    name: 'PAYMENTS',
    pk: 'payment_id (VARCHAR)',
    keys: ['PK payment_id', 'FK fee_id -> STUDENT_FEES', 'FK student_id -> STUDENTS', 'NOT NULL amount'],
    description: 'Settlement ledger recording verified gateway payments and payment method breakdowns.'
  },
  {
    id: 'transactions',
    name: 'TRANSACTIONS_LOG',
    pk: 'tx_hash (VARCHAR)',
    keys: ['PK tx_hash', 'FK payment_id -> PAYMENTS', 'UNIQUE gateway_ref', 'NOT NULL timestamp'],
    description: 'Immutable ACID audit ledger verifying gateway payload, status, and receipt hashes.'
  }
];

const constraints = [
  { label: 'PRIMARY KEY', desc: 'Enforces unique entity identification across all relation models' },
  { label: 'FOREIGN KEY', desc: 'Guarantees referential integrity between students, fees, and transactions' },
  { label: 'CHECK CONSTRAINTS', desc: 'Asserts payable = total - scholarship + penalty >= 0' },
  { label: 'UNIQUE', desc: 'Prevents duplicate roll numbers, gateway references, and active tokens' },
  { label: 'NOT NULL', desc: 'Strict field validation preventing missing financial records' },
  { label: 'ACID TRANSACTIONS', desc: 'Atomic payment locks ensure zero partial ledger updates' }
];

export const DatabaseIntelligenceSection = () => {
  const [selectedTable, setSelectedTable] = useState(tables[0]);

  return (
    <section className="landing-section" id="database" style={{ background: '#0A0A0A', borderTop: '1px solid rgba(200,166,70,0.15)', borderBottom: '1px solid rgba(200,166,70,0.15)' }}>
      <div className="landing-container py-5">
        
        {/* Header */}
        <SectionReveal variant="up">
          <div className="section-eyebrow">Database Architecture & DBMS Rigor</div>
          <h2
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: 'clamp(2.2rem, 4.5vw, 3.8rem)',
              fontWeight: '400',
              lineHeight: 1.15,
              color: '#FFFDF8',
              letterSpacing: '-0.02em',
              maxWidth: '850px',
              marginBottom: '1.5rem'
            }}
          >
            Engineered with <span style={{ color: '#D8B75C', fontStyle: 'italic' }}>Relational Integrity</span> at its core.
          </h2>
          <p
            style={{
              fontFamily: 'var(--font-sans)',
              fontSize: 'clamp(1rem, 1.5vw, 1.15rem)',
              color: '#CBD5E1',
              maxWidth: '750px',
              lineHeight: 1.7,
              marginBottom: '3.5rem'
            }}
          >
            EduPay is not merely an interface — it is an enterprise relational database management system designed to eliminate orphaned records, prevent ledger drift, and guarantee mathematical correctness.
          </p>
        </SectionReveal>

        {/* Interactive ERD Architecture Visualization */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem', alignItems: 'start', marginBottom: '3.5rem' }}>
          
          {/* Left Table Schema Explorer */}
          <SectionReveal variant="left">
            <div style={{ background: '#151515', border: '1px solid rgba(200,166,70,0.25)', borderRadius: '14px', padding: '1.5rem', boxShadow: '0 15px 35px rgba(0,0,0,0.4)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(200,166,70,0.15)', paddingBottom: '1rem', marginBottom: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#D8B75C', fontSize: '0.85rem', fontWeight: '700', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                  <Database size={18} />
                  <span>Relational Schema Models</span>
                </div>
                <span style={{ fontSize: '0.7rem', color: '#34D399', background: 'rgba(52, 211, 153, 0.12)', padding: '2px 8px', borderRadius: '4px', border: '1px solid rgba(52, 211, 153, 0.3)' }}>
                  ACID VALIDATED
                </span>
              </div>

              {/* Table List Pills */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {tables.map(tbl => {
                  const isSelected = selectedTable.id === tbl.id;
                  return (
                    <button
                      key={tbl.id}
                      onClick={() => setSelectedTable(tbl)}
                      style={{
                        background: isSelected ? 'rgba(200, 166, 70, 0.15)' : 'rgba(32, 32, 32, 0.6)',
                        border: `1px solid ${isSelected ? '#C8A646' : 'rgba(200, 166, 70, 0.12)'}`,
                        borderRadius: '8px',
                        padding: '1rem',
                        textAlign: 'left',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        color: isSelected ? '#FFFDF8' : '#9CA9B8'
                      }}
                    >
                      <div>
                        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.92rem', fontWeight: '700', color: isSelected ? '#D8B75C' : '#CBD5E1' }}>
                          {tbl.name}
                        </div>
                        <div style={{ fontSize: '0.74rem', color: '#9CA9B8', marginTop: '2px' }}>
                          {tbl.pk}
                        </div>
                      </div>
                      <ArrowRight size={16} color={isSelected ? '#D8B75C' : '#64748B'} />
                    </button>
                  );
                })}
              </div>
            </div>
          </SectionReveal>

          {/* Right Selected Table Detail & Flow */}
          <SectionReveal variant="right" delay={150}>
            <div style={{ background: '#151515', border: '1px solid rgba(200,166,70,0.25)', borderRadius: '14px', padding: '1.75rem', boxShadow: '0 15px 35px rgba(0,0,0,0.4)', minHeight: '380px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1rem' }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '1.25rem', fontWeight: '800', color: '#D8B75C' }}>
                  {selectedTable.name}
                </span>
                <span style={{ fontSize: '0.72rem', background: 'rgba(200, 166, 70, 0.12)', color: '#D8B75C', padding: '2px 8px', borderRadius: '4px', border: '1px solid rgba(200,166,70,0.25)' }}>
                  TABLE SPECIFICATION
                </span>
              </div>

              <p style={{ color: '#CBD5E1', fontSize: '0.92rem', lineHeight: 1.6, marginBottom: '1.5rem' }}>
                {selectedTable.description}
              </p>

              <div style={{ fontSize: '0.75rem', fontWeight: '700', letterSpacing: '0.1em', color: '#D8B75C', textTransform: 'uppercase', marginBottom: '0.75rem' }}>
                Enforced Constraints & Relationships:
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.75rem' }}>
                {selectedTable.keys.map((k, idx) => (
                  <div
                    key={idx}
                    style={{
                      background: 'rgba(32, 32, 32, 0.8)',
                      border: '1px solid rgba(200, 166, 70, 0.15)',
                      padding: '0.65rem 1rem',
                      borderRadius: '6px',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.82rem',
                      color: k.startsWith('PK') ? '#D8B75C' : k.startsWith('FK') ? '#FAF9F6' : '#34D399',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}
                  >
                    <Key size={14} />
                    <span>{k}</span>
                  </div>
                ))}
              </div>

              {/* Formula Callout */}
              <div style={{ background: 'rgba(10, 10, 10, 0.95)', borderLeft: '3px solid #C8A646', padding: '1rem', borderRadius: '0 8px 8px 0' }}>
                <div style={{ fontSize: '0.7rem', color: '#9CA9B8', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '4px' }}>
                  Mathematical Invariant
                </div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.88rem', color: '#FFFDF8' }}>
                  payable_amount = total - scholarship + penalty
                </div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.88rem', color: '#34D399', marginTop: '2px' }}>
                  pending_amount = payable_amount - paid_amount
                </div>
              </div>
            </div>
          </SectionReveal>

        </div>

        {/* 6 Constraint Badges Grid */}
        <SectionReveal variant="up" delay={300}>
          <div style={{ fontSize: '0.75rem', fontWeight: '700', letterSpacing: '0.15em', textTransform: 'uppercase', color: '#C8A646', marginBottom: '1.25rem' }}>
            DBMS Guarantees & Constraints
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
            {constraints.map(item => (
              <div
                key={item.label}
                style={{
                  background: 'rgba(21, 21, 21, 0.8)',
                  border: '1px solid rgba(200, 166, 70, 0.15)',
                  borderRadius: '10px',
                  padding: '1.25rem',
                  transition: 'border-color 0.2s'
                }}
              >
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem', fontWeight: '700', color: '#D8B75C', marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Check size={14} color="#34D399" />
                  <span>{item.label}</span>
                </div>
                <div style={{ fontSize: '0.8rem', color: '#9CA9B8', lineHeight: 1.5 }}>
                  {item.desc}
                </div>
              </div>
            ))}
          </div>
        </SectionReveal>

      </div>
    </section>
  );
};

export default DatabaseIntelligenceSection;
