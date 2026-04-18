'use client';

import { useState } from 'react';
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt, useConnect, useDisconnect } from 'wagmi';
import { parseEther, formatEther } from 'viem';
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '../contract';

export default function Home() {
  const { address, isConnected } = useAccount();
  const { connect, connectors } = useConnect();
  const { disconnect } = useDisconnect();

  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('0.001');
  const [message, setMessage] = useState('');
  const [queryAddress, setQueryAddress] = useState('');

  const { writeContract, data: hash, isPending } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  const { data: minTip } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 'MIN_TIP',
  });

  const { data: owner } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 'owner',
  });

  const { data: tipCount } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 'getTipCount',
    args: [queryAddress as `0x${string}`],
    query: { enabled: !!queryAddress },
  });

  const { data: totalReceived } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 'totalReceived',
    args: [queryAddress as `0x${string}`],
    query: { enabled: !!queryAddress },
  });

  const { data: receivedTips } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 'getReceivedTips',
    args: [queryAddress as `0x${string}`],
    query: { enabled: !!queryAddress },
  });

  const handleSendTip = () => {
    writeContract({
      address: CONTRACT_ADDRESS,
      abi: CONTRACT_ABI,
      functionName: 'sendTip',
      args: [recipient as `0x${string}`, message],
      value: parseEther(amount),
    });
  };

  const handleWithdraw = () => {
    writeContract({
      address: CONTRACT_ADDRESS,
      abi: CONTRACT_ABI,
      functionName: 'withdraw',
    });
  };

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: 32, fontFamily: 'sans-serif' }}>
      <h1 style={{ textAlign: 'center', fontSize: 40, marginBottom: 8 }}>🫙 Enhanced TipJar</h1>
      <p style={{ textAlign: 'center', color: '#666', marginBottom: 32 }}>팁을 보내고 내역을 확인하세요</p>

      {/* 지갑 연결 */}
      <div style={{ textAlign: 'center', marginBottom: 32 }}>
        {isConnected ? (
          <div>
            <p>연결된 주소: <strong>{address?.slice(0, 6)}...{address?.slice(-4)}</strong></p>
            {minTip && <p style={{ color: '#888', fontSize: 14 }}>최소 팁: {formatEther(minTip)} ETH</p>}
            <button onClick={() => disconnect()} style={{ padding: '8px 16px', cursor: 'pointer' }}>
              연결 해제
            </button>
          </div>
        ) : (
          <div>
            <p>지갑을 연결하세요</p>
            {connectors.map(connector => (
              <button key={connector.id} onClick={() => connect({ connector })}
                style={{ padding: '10px 20px', margin: 8, cursor: 'pointer', backgroundColor: '#4F46E5', color: 'white', border: 'none', borderRadius: 8 }}>
                {connector.name}으로 연결
              </button>
            ))}
          </div>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>

        {/* 팁 보내기 */}
        <div style={{ border: '1px solid #ddd', borderRadius: 12, padding: 24 }}>
          <h2>💸 팁 보내기</h2>
          <input
            style={{ width: '100%', padding: 10, marginBottom: 10, borderRadius: 8, border: '1px solid #ddd', boxSizing: 'border-box' }}
            placeholder="수신자 주소 (0x...)"
            value={recipient}
            onChange={e => setRecipient(e.target.value)}
          />
          <input
            style={{ width: '100%', padding: 10, marginBottom: 10, borderRadius: 8, border: '1px solid #ddd', boxSizing: 'border-box' }}
            type="number"
            placeholder="금액 (ETH)"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            step="0.001"
            min="0.001"
          />
          <input
            style={{ width: '100%', padding: 10, marginBottom: 10, borderRadius: 8, border: '1px solid #ddd', boxSizing: 'border-box' }}
            placeholder="메시지 (선택사항)"
            value={message}
            onChange={e => setMessage(e.target.value)}
          />
          <button
            onClick={handleSendTip}
            disabled={isPending || isConfirming || !recipient || !isConnected}
            style={{ width: '100%', padding: 12, backgroundColor: '#4F46E5', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 16 }}
          >
            {isPending ? '서명 중...' : isConfirming ? '확인 중...' : '팁 보내기'}
          </button>
          {isSuccess && <p style={{ color: 'green', marginTop: 8 }}>✅ 팁 전송 완료!</p>}
        </div>

        {/* 팁 내역 조회 */}
        <div style={{ border: '1px solid #ddd', borderRadius: 12, padding: 24 }}>
          <h2>🔍 팁 내역 조회</h2>
          <input
            style={{ width: '100%', padding: 10, marginBottom: 10, borderRadius: 8, border: '1px solid #ddd', boxSizing: 'border-box' }}
            placeholder="조회할 주소 (0x...)"
            value={queryAddress}
            onChange={e => setQueryAddress(e.target.value)}
          />
          {queryAddress && (
            <div style={{ marginBottom: 10 }}>
              <p style={{ margin: 4 }}>총 받은 횟수: <strong>{tipCount?.toString() ?? '0'}</strong></p>
              <p style={{ margin: 4 }}>총 받은 금액: <strong>{totalReceived ? formatEther(totalReceived) : '0'} ETH</strong></p>
            </div>
          )}
          <div style={{ maxHeight: 200, overflowY: 'auto' }}>
            {receivedTips && receivedTips.length > 0 ? (
              receivedTips.map((tip: any, i: number) => (
                <div key={i} style={{ backgroundColor: '#f5f5f5', borderRadius: 8, padding: 10, marginBottom: 8, fontSize: 14 }}>
                  <p style={{ margin: 2 }}>보낸 사람: {tip.from.slice(0, 6)}...{tip.from.slice(-4)}</p>
                  <p style={{ margin: 2 }}>금액: {formatEther(tip.amount)} ETH</p>
                  {tip.message && <p style={{ margin: 2 }}>메시지: {tip.message}</p>}
                </div>
              ))
            ) : queryAddress ? (
              <p style={{ color: '#888' }}>팁 내역이 없습니다.</p>
            ) : null}
          </div>
        </div>
      </div>

      {/* 오너 출금 */}
      {isConnected && address === owner && (
        <div style={{ border: '1px solid #ddd', borderRadius: 12, padding: 24, marginTop: 24 }}>
          <h2>🔐 오너 출금</h2>
          <p style={{ color: '#888', fontSize: 14 }}>컨트랙트 소유자만 사용 가능합니다.</p>
          <button
            onClick={handleWithdraw}
            disabled={isPending}
            style={{ padding: '12px 24px', backgroundColor: '#EAB308', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 16 }}
          >
            {isPending ? '출금 중...' : '출금하기'}
          </button>
        </div>
      )}
    </div>
  );
}