import { useRef, useState } from 'react';
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  Globe,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Music2,
  Play,
  Repeat2,
  Send,
  Share2,
  Smile,
  ThumbsUp,
} from 'lucide-react';

function getProxiedImageUrl(url) {
  if (!url || typeof url !== 'string') return '';
  if (url.startsWith('/') || url.startsWith('data:')) return url;
  if (
    url.includes('cdninstagram.com') ||
    url.includes('fbcdn.net') ||
    url.includes('tiktokcdn')
  ) {
    return `/api/image-proxy?url=${encodeURIComponent(url)}`;
  }
  return url;
}

function formatCount(n) {
  const num = Number(n) || 0;
  return new Intl.NumberFormat('fr-FR').format(num);
}

function formatRelativeDate(timestamp, { uppercase = false } = {}) {
  if (!timestamp) return uppercase ? 'RÉCENT' : 'Récent';
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return String(timestamp);

  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  let label;
  if (diffMin < 1) label = "À l'instant";
  else if (diffMin < 60) label = `Il y a ${diffMin} min`;
  else if (diffHours < 24) label = `Il y a ${diffHours} h`;
  else if (diffDays < 7) label = `Il y a ${diffDays} jour${diffDays > 1 ? 's' : ''}`;
  else {
    label = date.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }

  return uppercase ? label.toUpperCase() : label;
}

function renderFormattedText(text, tagColor = '#00376B') {
  if (!text) return null;
  const parts = text.split(/(#[\wÀ-ÿ_]+|@[\w._]+)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('#') || part.startsWith('@')) {
      return (
        <span key={idx} style={{ color: tagColor, fontWeight: 500 }}>
          {part}
        </span>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function AvatarBadge({ src, name, size = 32 }) {
  const [imgFailed, setImgFailed] = useState(false);
  const initials = (name || '?')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('') || '?';

  if (src && !imgFailed) {
    return (
      <img
        src={getProxiedImageUrl(src)}
        alt={name || 'Avatar'}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        style={{
          width: size,
          height: size,
          borderRadius: '50%',
          objectFit: 'cover',
          display: 'block',
        }}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        backgroundColor: '#1E293B',
        color: '#FFFFFF',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: Math.max(11, Math.round(size * 0.38)),
        fontWeight: 700,
      }}
    >
      {initials}
    </span>
  );
}

/**
 * Carte de post Instagram visuellement et fonctionnellement fidèle.
 */
export function InstagramPostCard({ post, profileUrl }) {
  const mediaList = Array.isArray(post?.images) && post.images.length > 0
    ? post.images
    : post?.displayUrl
      ? [post.displayUrl]
      : [];

  const [slideIndex, setSlideIndex] = useState(0);
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showHeartBurst, setShowHeartBurst] = useState(false);
  const [expandedCaption, setExpandedCaption] = useState(false);
  const [showAllComments, setShowAllComments] = useState(false);
  const [likedComments, setLikedComments] = useState({});
  const [commentText, setCommentText] = useState('');
  const [localComments, setLocalComments] = useState([]);
  const [copiedLink, setCopiedLink] = useState(false);

  const commentInputRef = useRef(null);

  if (!post) return null;

  const username = post.ownerUsername || post.ownerFullName || 'compte_instagram';
  const baseLikes = Number(post.likesCount) || 0;
  const displayLikes = baseLikes + (liked ? 1 : 0);
  const allComments = [...(post.latestComments || []), ...localComments];
  const totalComments = (Number(post.commentsCount) || allComments.length) + localComments.length;
  const caption = post.caption || '';
  const isLongCaption = caption.length > 140;
  const displayedCaption = isLongCaption && !expandedCaption
    ? `${caption.slice(0, 140)}...`
    : caption;

  const handleDoubleTap = () => {
    if (!liked) setLiked(true);
    setShowHeartBurst(true);
    setTimeout(() => setShowHeartBurst(false), 700);
  };

  const handleShare = async () => {
    const link = post.url || profileUrl || window.location.href;
    try {
      await navigator.clipboard.writeText(link);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      window.open(link, '_blank', 'noopener,noreferrer');
    }
  };

  const handleAddComment = (e) => {
    e.preventDefault();
    const trimmed = commentText.trim();
    if (!trimmed) return;
    setLocalComments((prev) => [
      ...prev,
      {
        id: `local-${Date.now()}`,
        ownerUsername: 'vous',
        text: trimmed,
        timestamp: new Date().toISOString(),
        likesCount: 0,
      },
    ]);
    setCommentText('');
    setShowAllComments(true);
  };

  const visibleComments = showAllComments ? allComments : allComments.slice(0, 2);

  return (
    <article
      aria-label={`Publication Instagram de ${username}`}
      style={{
        backgroundColor: '#FFFFFF',
        color: '#262626',
        border: '1px solid #DBDBDB',
        borderRadius: '8px',
        overflow: 'hidden',
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
        fontSize: '14px',
        lineHeight: 1.4,
        maxWidth: '470px',
        width: '100%',
        margin: '0 auto',
      }}
    >
      {/* En-tête Instagram */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '10px 14px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
          <div
            style={{
              padding: '2px',
              borderRadius: '50%',
              background: 'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)',
              flexShrink: 0,
            }}
          >
            <div style={{ padding: '2px', backgroundColor: '#FFFFFF', borderRadius: '50%' }}>
              <AvatarBadge src={post.ownerProfilePicUrl} name={username} size={32} />
            </div>
          </div>

          <div style={{ minWidth: 0 }}>
            <a
              href={profileUrl || post.url || '#'}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                color: '#262626',
                fontWeight: 600,
                fontSize: '14px',
                textDecoration: 'none',
                display: 'block',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {username}
            </a>
            {post.ownerFullName && post.ownerFullName !== username && (
              <span style={{ fontSize: '12px', color: '#737373', display: 'block' }}>
                {post.ownerFullName}
              </span>
            )}
          </div>
        </div>

        <a
          href={post.url || profileUrl || '#'}
          target="_blank"
          rel="noopener noreferrer"
          title="Ouvrir le post sur Instagram"
          aria-label="Ouvrir le post sur Instagram"
          style={{ color: '#262626', padding: '4px', display: 'inline-flex', alignItems: 'center' }}
        >
          <MoreHorizontal size={20} />
        </a>
      </div>

      {/* Média / Carrousel */}
      <div
        onDoubleClick={handleDoubleTap}
        style={{
          position: 'relative',
          backgroundColor: '#000000',
          aspectRatio: '1 / 1',
          width: '100%',
          overflow: 'hidden',
          userSelect: 'none',
          cursor: 'pointer',
        }}
      >
        {mediaList.length > 0 ? (
          <img
            src={getProxiedImageUrl(mediaList[slideIndex])}
            alt={post.alt || `Post Instagram de ${username}`}
            referrerPolicy="no-referrer"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
            }}
          />
        ) : (
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#A3A3A3',
              fontSize: '13px',
            }}
          >
            Aperçu média indisponible
          </div>
        )}

        {showHeartBurst && (
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              pointerEvents: 'none',
            }}
          >
            <Heart size={84} fill="#FFFFFF" color="#FFFFFF" style={{ opacity: 0.92 }} />
          </div>
        )}

        {mediaList.length > 1 && (
          <>
            {slideIndex > 0 && (
              <button
                type="button"
                aria-label="Image précédente"
                onClick={(e) => {
                  e.stopPropagation();
                  setSlideIndex((i) => Math.max(0, i - 1));
                }}
                style={{
                  position: 'absolute',
                  left: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  backgroundColor: 'rgba(26, 26, 26, 0.72)',
                  color: '#FFFFFF',
                  border: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <ChevronLeft size={18} />
              </button>
            )}
            {slideIndex < mediaList.length - 1 && (
              <button
                type="button"
                aria-label="Image suivante"
                onClick={(e) => {
                  e.stopPropagation();
                  setSlideIndex((i) => Math.min(mediaList.length - 1, i + 1));
                }}
                style={{
                  position: 'absolute',
                  right: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  backgroundColor: 'rgba(26, 26, 26, 0.72)',
                  color: '#FFFFFF',
                  border: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <ChevronRight size={18} />
              </button>
            )}
            <span
              style={{
                position: 'absolute',
                top: '12px',
                right: '12px',
                backgroundColor: 'rgba(0, 0, 0, 0.7)',
                color: '#FFFFFF',
                fontSize: '12px',
                fontWeight: 600,
                padding: '3px 8px',
                borderRadius: '999px',
              }}
            >
              {slideIndex + 1}/{mediaList.length}
            </span>
          </>
        )}
      </div>

      {/* Points de carrousel */}
      {mediaList.length > 1 && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '4px',
            paddingTop: '10px',
          }}
        >
          {mediaList.map((_, idx) => (
            <button
              key={idx}
              type="button"
              aria-label={`Aller à l'image ${idx + 1}`}
              onClick={() => setSlideIndex(idx)}
              style={{
                width: '6px',
                height: '6px',
                padding: 0,
                borderRadius: '50%',
                border: 'none',
                cursor: 'pointer',
                backgroundColor: idx === slideIndex ? '#0095F6' : '#DBDBDB',
              }}
            />
          ))}
        </div>
      )}

      {/* Barre d'actions Instagram */}
      <div style={{ padding: '10px 14px 4px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <button
              type="button"
              aria-label={liked ? "Ne plus aimer" : "J'aime"}
              aria-pressed={liked}
              onClick={() => setLiked((v) => !v)}
              style={{
                background: 'none',
                border: 'none',
                padding: 0,
                cursor: 'pointer',
                color: liked ? '#FF3040' : '#262626',
                display: 'inline-flex',
              }}
            >
              <Heart size={24} fill={liked ? '#FF3040' : 'none'} />
            </button>

            <button
              type="button"
              aria-label="Commenter"
              onClick={() => commentInputRef.current?.focus()}
              style={{
                background: 'none',
                border: 'none',
                padding: 0,
                cursor: 'pointer',
                color: '#262626',
                display: 'inline-flex',
              }}
            >
              <MessageCircle size={24} />
            </button>

            <button
              type="button"
              aria-label="Partager le post"
              onClick={handleShare}
              style={{
                background: 'none',
                border: 'none',
                padding: 0,
                cursor: 'pointer',
                color: '#262626',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              <Send size={22} />
              {copiedLink && (
                <span style={{ fontSize: '11px', color: '#0095F6', fontWeight: 600 }}>
                  Lien copié
                </span>
              )}
            </button>
          </div>

          <button
            type="button"
            aria-label={saved ? 'Retirer des enregistrements' : 'Enregistrer'}
            aria-pressed={saved}
            onClick={() => setSaved((v) => !v)}
            style={{
              background: 'none',
              border: 'none',
              padding: 0,
              cursor: 'pointer',
              color: '#262626',
              display: 'inline-flex',
            }}
          >
            <Bookmark size={23} fill={saved ? '#262626' : 'none'} />
          </button>
        </div>

        {/* Compteur de J'aime */}
        <div style={{ marginTop: '8px', fontWeight: 600, fontSize: '14px', color: '#262626' }}>
          {formatCount(displayLikes)} J&apos;aime
        </div>

        {/* Légende */}
        {caption && (
          <div style={{ marginTop: '6px', fontSize: '14px', color: '#262626', wordBreak: 'break-word' }}>
            <span style={{ fontWeight: 600, marginRight: '6px' }}>{username}</span>
            <span style={{ whiteSpace: 'pre-line' }}>
              {renderFormattedText(displayedCaption, '#00376B')}
            </span>
            {isLongCaption && (
              <button
                type="button"
                onClick={() => setExpandedCaption((v) => !v)}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: '0 0 0 4px',
                  color: '#737373',
                  fontSize: '14px',
                  cursor: 'pointer',
                }}
              >
                {expandedCaption ? 'moins' : 'plus'}
              </button>
            )}
          </div>
        )}

        {/* Commentaires */}
        {totalComments > 0 && (
          <div style={{ marginTop: '6px' }}>
            {allComments.length > 2 && !showAllComments && (
              <button
                type="button"
                onClick={() => setShowAllComments(true)}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  color: '#737373',
                  fontSize: '14px',
                  cursor: 'pointer',
                  marginBottom: '4px',
                }}
              >
                Voir les {formatCount(totalComments)} commentaires
              </button>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {visibleComments.map((c) => {
                const cLiked = !!likedComments[c.id];
                return (
                  <div
                    key={c.id}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      justifyContent: 'space-between',
                      gap: '8px',
                      fontSize: '13.5px',
                    }}
                  >
                    <div style={{ wordBreak: 'break-word' }}>
                      <span style={{ fontWeight: 600, marginRight: '6px' }}>
                        {c.ownerUsername}
                      </span>
                      <span>{renderFormattedText(c.text, '#00376B')}</span>
                    </div>
                    <button
                      type="button"
                      aria-label="Aimer ce commentaire"
                      onClick={() =>
                        setLikedComments((prev) => ({ ...prev, [c.id]: !prev[c.id] }))
                      }
                      style={{
                        background: 'none',
                        border: 'none',
                        padding: '2px 0 0',
                        cursor: 'pointer',
                        color: cLiked ? '#FF3040' : '#737373',
                        flexShrink: 0,
                      }}
                    >
                      <Heart size={12} fill={cLiked ? '#FF3040' : 'none'} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Date & Lien externe */}
        <div
          style={{
            marginTop: '8px',
            marginBottom: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span style={{ fontSize: '10px', color: '#737373', letterSpacing: '0.02em' }}>
            {formatRelativeDate(post.timestamp, { uppercase: true })}
          </span>
          {post.url && (
            <a
              href={post.url}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                fontSize: '12px',
                color: '#0095F6',
                fontWeight: 600,
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              <span>Voir sur Instagram</span>
              <ExternalLink size={12} />
            </a>
          )}
        </div>
      </div>

      {/* Champ Ajouter un commentaire */}
      <form
        onSubmit={handleAddComment}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          padding: '10px 14px',
          borderTop: '1px solid #EFEFEF',
        }}
      >
        <Smile size={20} color="#737373" aria-hidden="true" />
        <input
          ref={commentInputRef}
          type="text"
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
          placeholder="Ajouter un commentaire..."
          aria-label="Ajouter un commentaire Instagram"
          style={{
            flex: 1,
            border: 'none',
            outline: 'none',
            fontSize: '14px',
            color: '#262626',
            backgroundColor: 'transparent',
          }}
        />
        <button
          type="submit"
          disabled={!commentText.trim()}
          style={{
            background: 'none',
            border: 'none',
            padding: 0,
            color: '#0095F6',
            fontWeight: 600,
            fontSize: '14px',
            cursor: commentText.trim() ? 'pointer' : 'default',
            opacity: commentText.trim() ? 1 : 0.35,
          }}
        >
          Publier
        </button>
      </form>
    </article>
  );
}

/**
 * Carte de post Facebook visuellement et fonctionnellement fidèle.
 */
export function FacebookPostCard({ post, profileUrl }) {
  const mediaList = Array.isArray(post?.images) && post.images.length > 0
    ? post.images
    : post?.displayUrl
      ? [post.displayUrl]
      : [];

  const [liked, setLiked] = useState(false);
  const [expandedText, setExpandedText] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [localComments, setLocalComments] = useState([]);
  const [localShares, setLocalShares] = useState(0);
  const [copiedLink, setCopiedLink] = useState(false);

  const commentInputRef = useRef(null);

  if (!post) return null;

  const pageName = post.ownerFullName || post.ownerUsername || 'Page Facebook';
  const baseLikes = Number(post.likesCount) || 0;
  const displayLikes = baseLikes + (liked ? 1 : 0);
  const allComments = [...(post.latestComments || []), ...localComments];
  const displayCommentsCount = Math.max(Number(post.commentsCount) || 0, 0) + localComments.length;
  const displayShares = (Number(post.sharesCount) || 0) + localShares;

  const caption = post.caption || '';
  const isLongText = caption.length > 220;
  const displayedText = isLongText && !expandedText
    ? `${caption.slice(0, 220)}...`
    : caption;

  const handleShare = async () => {
    setLocalShares((s) => s + 1);
    const link = post.url || profileUrl || window.location.href;
    try {
      await navigator.clipboard.writeText(link);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      window.open(link, '_blank', 'noopener,noreferrer');
    }
  };

  const handleCommentClick = () => {
    setShowComments(true);
    setTimeout(() => commentInputRef.current?.focus(), 40);
  };

  const handleAddComment = (e) => {
    e.preventDefault();
    const trimmed = commentText.trim();
    if (!trimmed) return;
    setLocalComments((prev) => [
      ...prev,
      {
        id: `fb-local-${Date.now()}`,
        ownerUsername: 'Vous',
        text: trimmed,
        timestamp: new Date().toISOString(),
      },
    ]);
    setCommentText('');
    setShowComments(true);
  };

  return (
    <article
      aria-label={`Publication Facebook de ${pageName}`}
      style={{
        backgroundColor: '#FFFFFF',
        color: '#050505',
        border: '1px solid #CED0D4',
        borderRadius: '8px',
        overflow: 'hidden',
        fontFamily: "'Segoe UI', Helvetica, Arial, sans-serif",
        fontSize: '15px',
        lineHeight: 1.35,
        maxWidth: '500px',
        width: '100%',
        margin: '0 auto',
      }}
    >
      {/* En-tête Facebook */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '12px 16px 8px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
          <AvatarBadge src={post.ownerProfilePicUrl} name={pageName} size={40} />
          <div style={{ minWidth: 0 }}>
            <a
              href={profileUrl || post.url || '#'}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                color: '#050505',
                fontWeight: 600,
                fontSize: '15px',
                textDecoration: 'none',
                display: 'block',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {pageName}
            </a>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '13px',
                color: '#65676B',
              }}
            >
              <span>{formatRelativeDate(post.timestamp)}</span>
              <span aria-hidden="true">·</span>
              <Globe size={12} aria-label="Public" />
            </div>
          </div>
        </div>

        <a
          href={post.url || profileUrl || '#'}
          target="_blank"
          rel="noopener noreferrer"
          title="Ouvrir le post sur Facebook"
          aria-label="Ouvrir le post sur Facebook"
          style={{ color: '#65676B', padding: '6px', borderRadius: '50%', display: 'inline-flex' }}
        >
          <MoreHorizontal size={20} />
        </a>
      </div>

      {/* Texte du post */}
      {caption && (
        <div style={{ padding: '4px 16px 12px', fontSize: '15px', color: '#050505', wordBreak: 'break-word' }}>
          <span style={{ whiteSpace: 'pre-line' }}>
            {renderFormattedText(displayedText, '#1877F2')}
          </span>
          {isLongText && (
            <button
              type="button"
              onClick={() => setExpandedText((v) => !v)}
              style={{
                background: 'none',
                border: 'none',
                padding: '0 0 0 6px',
                color: '#65676B',
                fontWeight: 600,
                fontSize: '14px',
                cursor: 'pointer',
              }}
            >
              {expandedText ? 'Voir moins' : 'En voir plus'}
            </button>
          )}
        </div>
      )}

      {/* Média Facebook */}
      {mediaList.length > 0 && (
        <div style={{ backgroundColor: '#F0F2F5', width: '100%' }}>
          <img
            src={getProxiedImageUrl(mediaList[0])}
            alt={`Illustration du post Facebook de ${pageName}`}
            referrerPolicy="no-referrer"
            style={{
              width: '100%',
              maxHeight: '420px',
              objectFit: 'cover',
              display: 'block',
            }}
          />
        </div>
      )}

      {/* Compteurs réactions / commentaires / partages */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '10px 16px',
          fontSize: '13px',
          color: '#65676B',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span
            aria-hidden="true"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '18px',
              height: '18px',
              borderRadius: '50%',
              backgroundColor: '#1877F2',
              color: '#FFFFFF',
            }}
          >
            <ThumbsUp size={11} fill="#FFFFFF" />
          </span>
          <span>{formatCount(displayLikes)}</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            type="button"
            onClick={() => setShowComments((v) => !v)}
            style={{
              background: 'none',
              border: 'none',
              padding: 0,
              color: '#65676B',
              fontSize: '13px',
              cursor: 'pointer',
            }}
          >
            {formatCount(displayCommentsCount)} commentaire{displayCommentsCount > 1 ? 's' : ''}
          </button>
          <span>
            {formatCount(displayShares)} partage{displayShares > 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {/* Barre d'actions Facebook */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
          margin: '0 12px',
          padding: '4px 0',
          borderTop: '1px solid #CED0D4',
          borderBottom: showComments ? '1px solid #CED0D4' : 'none',
        }}
      >
        <button
          type="button"
          aria-pressed={liked}
          onClick={() => setLiked((v) => !v)}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            padding: '8px 4px',
            background: 'none',
            border: 'none',
            borderRadius: '4px',
            color: liked ? '#1877F2' : '#65676B',
            fontWeight: 600,
            fontSize: '14px',
            cursor: 'pointer',
          }}
        >
          <ThumbsUp size={18} fill={liked ? '#1877F2' : 'none'} />
          <span>J&apos;aime</span>
        </button>

        <button
          type="button"
          onClick={handleCommentClick}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            padding: '8px 4px',
            background: 'none',
            border: 'none',
            borderRadius: '4px',
            color: '#65676B',
            fontWeight: 600,
            fontSize: '14px',
            cursor: 'pointer',
          }}
        >
          <MessageCircle size={18} />
          <span>Commenter</span>
        </button>

        <button
          type="button"
          onClick={handleShare}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            padding: '8px 4px',
            background: 'none',
            border: 'none',
            borderRadius: '4px',
            color: copiedLink ? '#1877F2' : '#65676B',
            fontWeight: 600,
            fontSize: '14px',
            cursor: 'pointer',
          }}
        >
          <Share2 size={18} />
          <span>{copiedLink ? 'Copié !' : 'Partager'}</span>
        </button>
      </div>

      {/* Section commentaires Facebook */}
      {showComments && (
        <div style={{ padding: '10px 16px 12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {allComments.map((c) => (
            <div key={c.id} style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
              <AvatarBadge name={c.ownerUsername} size={28} />
              <div
                style={{
                  backgroundColor: '#F0F2F5',
                  borderRadius: '16px',
                  padding: '8px 12px',
                  fontSize: '13.5px',
                  maxWidth: '100%',
                  wordBreak: 'break-word',
                }}
              >
                <div style={{ fontWeight: 600, color: '#050505' }}>{c.ownerUsername}</div>
                <div style={{ color: '#050505' }}>{c.text}</div>
              </div>
            </div>
          ))}

          <form onSubmit={handleAddComment} style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '4px' }}>
            <AvatarBadge name="Vous" size={28} />
            <div
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                backgroundColor: '#F0F2F5',
                borderRadius: '20px',
                padding: '6px 12px',
              }}
            >
              <input
                ref={commentInputRef}
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Écrire un commentaire..."
                aria-label="Écrire un commentaire Facebook"
                style={{
                  flex: 1,
                  border: 'none',
                  outline: 'none',
                  backgroundColor: 'transparent',
                  fontSize: '14px',
                  color: '#050505',
                }}
              />
              <button
                type="submit"
                disabled={!commentText.trim()}
                aria-label="Envoyer le commentaire"
                style={{
                  background: 'none',
                  border: 'none',
                  padding: '2px',
                  color: '#1877F2',
                  cursor: commentText.trim() ? 'pointer' : 'default',
                  opacity: commentText.trim() ? 1 : 0.35,
                  display: 'inline-flex',
                }}
              >
                <Send size={16} />
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Pied avec lien direct Facebook */}
      {post.url && (
        <div
          style={{
            padding: '8px 16px',
            borderTop: '1px solid #F0F2F5',
            display: 'flex',
            justifyContent: 'flex-end',
          }}
        >
          <a
            href={post.url}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              fontSize: '12.5px',
              color: '#1877F2',
              fontWeight: 600,
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <span>Voir sur Facebook</span>
            <ExternalLink size={12} />
          </a>
        </div>
      )}
    </article>
  );
}

/**
 * Carte d'affichage d'un post TikTok (format vidéo vertical + rail d'interactions).
 */
export function TikTokPostCard({ post, profileUrl }) {
  if (!post) return null;
  const authorName = post.ownerFullName || post.ownerUsername || 'Compte TikTok';
  const handle = post.ownerUsername ? `@${String(post.ownerUsername).replace(/^@/, '')}` : '';
  const coverSrc = getProxiedImageUrl(post.displayUrl);

  return (
    <article
      style={{
        backgroundColor: '#FFFFFF',
        border: '1px solid #DBDBDB',
        borderRadius: '10px',
        overflow: 'hidden',
        color: '#0F172A',
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
      {/* En-tête TikTok */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '12px 14px',
          borderBottom: '1px solid #F1F5F9',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
          <div
            style={{
              padding: '2px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #25F4EE, #FE2C55)',
              flexShrink: 0,
            }}
          >
            <div style={{ background: '#FFF', padding: '1.5px', borderRadius: '50%' }}>
              <AvatarBadge src={post.ownerProfilePicUrl} name={authorName} size={34} />
            </div>
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#0F172A', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {authorName}
            </div>
            <div style={{ fontSize: '12px', color: '#64748B', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {handle ? `${handle} · ` : ''}{formatRelativeDate(post.timestamp)}
            </div>
          </div>
        </div>
        {(post.url || profileUrl) && (
          <a
            href={post.url || profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              backgroundColor: '#FE2C55',
              color: '#FFFFFF',
              fontSize: '12px',
              fontWeight: 600,
              padding: '6px 12px',
              borderRadius: '6px',
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              flexShrink: 0,
            }}
          >
            <span>Voir sur TikTok</span>
            <ExternalLink size={12} aria-hidden="true" />
          </a>
        )}
      </div>

      {/* Aperçu vidéo vertical + rail d'actions à droite */}
      {coverSrc && (
        <div
          style={{
            position: 'relative',
            backgroundColor: '#0B0F17',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            maxHeight: '420px',
            overflow: 'hidden',
          }}
        >
          <img
            src={coverSrc}
            alt={post.caption ? post.caption.slice(0, 80) : 'Vidéo TikTok'}
            referrerPolicy="no-referrer"
            style={{
              width: '100%',
              maxHeight: '420px',
              objectFit: 'cover',
              display: 'block',
            }}
          />
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(to top, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0) 45%)',
              pointerEvents: 'none',
            }}
          />
          <span
            aria-hidden="true"
            style={{
              position: 'absolute',
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              backgroundColor: 'rgba(15, 23, 42, 0.72)',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1.5px solid rgba(255,255,255,0.35)',
            }}
          >
            <Play size={20} fill="#FFFFFF" />
          </span>

          {/* Rail TikTok à droite */}
          <div
            style={{
              position: 'absolute',
              right: '10px',
              bottom: '14px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '10px',
              color: '#FFFFFF',
              fontSize: '11px',
              fontWeight: 600,
              textShadow: '0 1px 3px rgba(0,0,0,0.8)',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' }}>
              <Heart size={20} fill="#FE2C55" color="#FE2C55" aria-hidden="true" />
              <span>{formatCount(post.likesCount)}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' }}>
              <MessageCircle size={20} fill="#FFFFFF" color="#FFFFFF" aria-hidden="true" />
              <span>{formatCount(post.commentsCount)}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' }}>
              <Share2 size={20} color="#FFFFFF" aria-hidden="true" />
              <span>{formatCount(post.sharesCount)}</span>
            </div>
          </div>

          {/* Son / Vues en bas à gauche */}
          <div
            style={{
              position: 'absolute',
              left: '12px',
              bottom: '12px',
              right: '64px',
              color: '#FFFFFF',
              fontSize: '12px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              textShadow: '0 1px 3px rgba(0,0,0,0.85)',
            }}
          >
            <Music2 size={13} aria-hidden="true" />
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              Son original — {handle || authorName}
              {Number(post.viewsCount) > 0 ? ` · ${formatCount(post.viewsCount)} vues` : ''}
            </span>
          </div>
        </div>
      )}

      {/* Légende */}
      {post.caption && (
        <div style={{ padding: '12px 14px', fontSize: '13.5px', lineHeight: 1.45, color: '#0F172A' }}>
          {renderFormattedText(post.caption, '#FE2C55')}
        </div>
      )}
    </article>
  );
}

/**
 * Carte d'affichage d'un post X (Twitter) fidèle au design natif X.
 */
export function XPostCard({ post, profileUrl }) {
  if (!post) return null;
  const authorName = post.ownerFullName || post.ownerUsername || 'Compte X';
  const handle = post.ownerUsername ? `@${String(post.ownerUsername).replace(/^@/, '')}` : '';
  const mediaSrc = getProxiedImageUrl(post.displayUrl);

  return (
    <article
      style={{
        backgroundColor: '#FFFFFF',
        border: '1px solid #CFD9DE',
        borderRadius: '12px',
        padding: '14px 16px',
        color: '#0F1419',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
      }}
    >
      {/* En-tête X */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
          <AvatarBadge src={post.ownerProfilePicUrl} name={authorName} size={40} />
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: '14.5px', fontWeight: 700, color: '#0F1419', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {authorName}
            </div>
            <div style={{ fontSize: '13px', color: '#536471', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {handle ? `${handle} · ` : ''}{formatRelativeDate(post.timestamp)}
            </div>
          </div>
        </div>

        {(post.url || profileUrl) && (
          <a
            href={post.url || profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Voir sur X"
            style={{
              color: '#0F1419',
              fontSize: '12px',
              fontWeight: 700,
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '4px 10px',
              borderRadius: '9999px',
              border: '1px solid #CFD9DE',
              flexShrink: 0,
            }}
          >
            <span>𝕏</span>
            <ExternalLink size={12} aria-hidden="true" />
          </a>
        )}
      </div>

      {/* Texte du tweet */}
      {post.caption && (
        <p style={{ margin: 0, fontSize: '15px', lineHeight: 1.45, color: '#0F1419', whiteSpace: 'pre-line', wordBreak: 'break-word' }}>
          {renderFormattedText(post.caption, '#1D9BF0')}
        </p>
      )}

      {/* Média */}
      {mediaSrc && (
        <div
          style={{
            borderRadius: '14px',
            overflow: 'hidden',
            border: '1px solid #CFD9DE',
            backgroundColor: '#F7F9F9',
          }}
        >
          <img
            src={mediaSrc}
            alt={post.caption ? post.caption.slice(0, 80) : 'Média du post X'}
            referrerPolicy="no-referrer"
            style={{ width: '100%', maxHeight: '360px', objectFit: 'cover', display: 'block' }}
          />
        </div>
      )}

      {/* Barre d'actions X */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingTop: '10px',
          borderTop: '1px solid #EFF3F4',
          color: '#536471',
          fontSize: '12.5px',
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
          <MessageCircle size={15} aria-hidden="true" />
          <span>{formatCount(post.commentsCount)}</span>
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
          <Repeat2 size={15} aria-hidden="true" />
          <span>{formatCount(post.retweetsCount)}</span>
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
          <Heart size={15} aria-hidden="true" />
          <span>{formatCount(post.likesCount)}</span>
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
          <Eye size={15} aria-hidden="true" />
          <span>{formatCount(post.viewsCount)}</span>
        </span>
      </div>
    </article>
  );
}
