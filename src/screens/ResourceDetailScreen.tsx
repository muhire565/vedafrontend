import React, { useMemo } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  SafeAreaView,
  useWindowDimensions,
  Platform,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { ChevronLeft, Share2, Clock, Tag, Play } from 'lucide-react-native';
import { COLORS, SPACING, FONTS, SIZES } from '../constants/Theme';
import { isProbablyDirectVideo, toYouTubeEmbedUrl } from '../utils/youtubeEmbed';

const ResourceDetailScreen = ({ route, navigation }: any) => {
  const { resource } = route.params;
  const { width } = useWindowDimensions();
  const videoHeight = Math.min(220, Math.round(width * 0.56));

  const videoSource = resource?.videoUrl || (resource?.type === 'video' ? resource?.content : null);
  const embedUrl = useMemo(() => toYouTubeEmbedUrl(videoSource), [videoSource]);
  const directVideo = useMemo(
    () => (embedUrl ? false : isProbablyDirectVideo(videoSource)),
    [embedUrl, videoSource]
  );

  const directVideoHtml = useMemo(() => {
    if (!videoSource || !directVideo) return '';
    const safe = String(videoSource)
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;');
    return `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" /></head><body style="margin:0;background:#000;display:flex;align-items:center;justify-content:center;min-height:100%;"><video controls playsinline style="width:100%;max-height:100%;" src="${safe}"></video></body></html>`;
  }, [videoSource, directVideo]);

  const showVideoPlayer =
    resource?.type === 'video' && (embedUrl || (directVideo && videoSource));

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        <View style={styles.imageHeader}>
          <Image
            source={{
              uri:
                resource.thumbnail ||
                'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800',
            }}
            style={styles.heroImage}
          />
          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.iconButton} onPress={() => navigation.goBack()}>
              <ChevronLeft size={24} color={COLORS.white} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconButton}>
              <Share2 size={20} color={COLORS.white} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.content}>
          <View style={styles.badgeRow}>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryText}>{resource.category || 'Fitness'}</Text>
            </View>
            <View style={styles.metaItem}>
              <Clock size={16} color={COLORS.textLight} />
              <Text style={styles.metaText}>
                {resource.readTime || resource.duration || '5 min'}
              </Text>
            </View>
          </View>

          <Text style={styles.title}>{resource.title}</Text>

          <View style={styles.authorSection}>
            <View style={styles.authorAvatar} />
            <View>
              <Text style={styles.authorName}>{resource.author || 'Medifit Expert'}</Text>
              <Text style={styles.publishDate}>{new Date().toLocaleDateString()}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          {resource.type !== 'video' && (
            <Text style={styles.articleBody}>
              {resource.content ||
                'MedifitAI provides you with the latest insights into nutrition, exercise, and mental well-being.'}
            </Text>
          )}

          {resource.type === 'video' && (
            <>
              {showVideoPlayer ? (
                <View style={[styles.videoWrap, { height: videoHeight }]}>
                  {embedUrl ? (
                    <WebView
                      source={{ uri: embedUrl }}
                      style={styles.webview}
                      allowsFullscreenVideo
                      allowsInlineMediaPlayback
                      mediaPlaybackRequiresUserAction={false}
                      javaScriptEnabled
                      domStorageEnabled
                      startInLoadingState
                      setSupportMultipleWindows={false}
                    />
                  ) : (
                    <WebView
                      source={{ html: directVideoHtml, baseUrl: 'https://medifit.ai' }}
                      style={styles.webview}
                      allowsFullscreenVideo
                      allowsInlineMediaPlayback
                      mediaPlaybackRequiresUserAction={false}
                      javaScriptEnabled
                      domStorageEnabled
                      originWhitelist={['*']}
                    />
                  )}
                </View>
              ) : (
                <View style={styles.videoPlaceholder}>
                  <View style={styles.playButton}>
                    <Play size={40} color={COLORS.white} fill={COLORS.white} />
                  </View>
                  <Text style={styles.videoText}>
                    No playable video URL for this resource. Add a valid YouTube or direct MP4 link
                    in the admin / seed data.
                  </Text>
                </View>
              )}

              {!!resource.content && resource.content !== videoSource && (
                <Text style={styles.articleBody}>{resource.content}</Text>
              )}
            </>
          )}

          <View style={styles.tagSection}>
            <Tag size={16} color={COLORS.primary} />
            {resource.tags?.map((tag: string) => (
              <View key={tag} style={styles.tagBadge}>
                <Text style={styles.tagText}>#{tag}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  imageHeader: {
    width: '100%',
    height: 250,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  headerActions: {
    position: 'absolute',
    top: SPACING.lg,
    left: SPACING.lg,
    right: SPACING.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    padding: SPACING.xl,
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    marginTop: -30,
  },
  badgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  categoryBadge: {
    backgroundColor: '#eff6ff',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
    textTransform: 'uppercase',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    color: COLORS.textLight,
  },
  title: {
    ...FONTS.h2,
    color: COLORS.text,
    lineHeight: 32,
    marginBottom: SPACING.xl,
  },
  authorSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginBottom: SPACING.xl,
  },
  authorAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.border,
  },
  authorName: {
    ...FONTS.body1,
    fontWeight: '700',
    color: COLORS.text,
  },
  publishDate: {
    fontSize: 12,
    color: COLORS.textLight,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginBottom: SPACING.xl,
  },
  articleBody: {
    ...FONTS.body1,
    color: COLORS.text,
    lineHeight: 26,
    marginBottom: SPACING.xxl,
  },
  videoWrap: {
    width: '100%',
    borderRadius: SIZES.radius,
    overflow: 'hidden',
    marginBottom: SPACING.xl,
    backgroundColor: '#000',
    ...(Platform.OS === 'android' ? { elevation: 2 } : {}),
  },
  webview: {
    flex: 1,
    backgroundColor: '#000',
  },
  videoPlaceholder: {
    width: '100%',
    minHeight: 200,
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
  },
  playButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  videoText: {
    fontSize: 12,
    color: COLORS.textLight,
    textAlign: 'center',
  },
  tagSection: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    alignItems: 'center',
    paddingBottom: SPACING.xxl,
  },
  tagBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  tagText: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '600',
  },
});

export default ResourceDetailScreen;
