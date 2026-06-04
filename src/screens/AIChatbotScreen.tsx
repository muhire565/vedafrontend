import React, { useState, useEffect, useRef, useLayoutEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  Animated,
  StatusBar,
} from 'react-native';
import { Send, Bot, Sparkles, Zap, Flame, Moon, Droplets } from 'lucide-react-native';
import { COLORS, SPACING, FONTS } from '../constants/Theme';
import { aiApi } from '../services/api';
import { useAuth } from '../context/AuthContext';

/* ─── Typing Indicator ─── */
const TypingIndicator = () => {
  const dots = [
    useRef(new Animated.Value(0)).current,
    useRef(new Animated.Value(0)).current,
    useRef(new Animated.Value(0)).current,
  ];

  useEffect(() => {
    const anims = dots.map((dot, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.timing(dot, { toValue: 1, duration: 350, delay: i * 150, useNativeDriver: true }),
          Animated.timing(dot, { toValue: 0, duration: 350, useNativeDriver: true }),
        ])
      )
    );
    anims.forEach((a) => a.start());
    return () => anims.forEach((a) => a.stop());
  }, []);

  return (
    <View style={styles.typingContainer}>
      {dots.map((dot, i) => (
        <Animated.View
          key={i}
          style={[
            styles.typingDot,
            {
              opacity: dot.interpolate({ inputRange: [0, 1], outputRange: [0.25, 1] }),
              transform: [
                {
                  translateY: dot.interpolate({ inputRange: [0, 1], outputRange: [0, -5] }),
                },
              ],
            },
          ]}
        />
      ))}
    </View>
  );
};

/* ─── AI Avatar ─── */
const AIAvatar = () => (
  <View style={styles.aiAvatar}>
    <Bot size={18} color={COLORS.white} />
  </View>
);

/* ─── Quick Action Chip ─── */
const QuickChip = ({ icon: Icon, label, onPress }: any) => (
  <TouchableOpacity style={styles.chip} onPress={onPress} activeOpacity={0.7}>
    <Icon size={14} color={COLORS.primary} style={{ marginRight: 6 }} />
    <Text style={styles.chipText}>{label}</Text>
  </TouchableOpacity>
);

const AIChatbotScreen = ({ navigation }: any) => {
  const { user } = useAuth();
  const firstName = user?.fullName?.split(' ')[0] || 'there';

  const getGreeting = () => {
    const od = user?.onboardingData;
    if (!od || !user?.onboardingCompleted) {
      return `Hello ${firstName}! I'm your MedifitAI coach. How can I help you reach your fitness goals today?`;
    }
    const age = od.age ? `${od.age} years old` : 'your age';
    const weight = od.weight ? `${od.weight} kg` : 'your current weight';
    const goal = od.goal ? od.goal.replace(/-/g, ' ') : 'your fitness goal';
    return `Hello ${firstName}! I see you're ${age}, weigh ${weight}, and your goal is ${goal}. Ask me anything — I'll give you a personalized answer.`;
  };

  const [messages, setMessages] = useState<any[]>([
    {
      id: 1,
      sender: 'ai',
      text: getGreeting(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);

  useLayoutEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, [navigation]);

  const handleSend = async () => {
    if (!inputText.trim() || isLoading) return;

    const userMessage = {
      id: Date.now(),
      sender: 'user',
      text: inputText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);

    try {
      const history = messages.map((m) => ({ sender: m.sender, text: m.text }));
      const response = await aiApi.chat(inputText, history);

      if (response.success && response.data) {
        const aiMessage = {
          id: Date.now() + 1,
          sender: 'ai',
          text: response.data.message,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages((prev) => [...prev, aiMessage]);
      }
    } catch (error) {
      const errorMessage = {
        id: Date.now() + 1,
        sender: 'ai',
        text: "I'm having trouble connecting. Please try again in a moment.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const quickActions = [
    { icon: Zap, label: 'Workout for me today' },
    { icon: Flame, label: 'Meal idea for my goal' },
    { icon: Moon, label: 'Sleep improvement tips' },
    { icon: Droplets, label: 'Hydration plan' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.headerAvatar}>
            <Bot size={20} color={COLORS.white} />
          </View>
          <View>
            <Text style={styles.headerTitle}>Medifit AI Coach</Text>
            <View style={styles.onlineRow}>
              <View style={styles.onlineDot} />
              <Text style={styles.onlineText}>Online</Text>
            </View>
          </View>
        </View>
        <Sparkles size={22} color={COLORS.warning} />
      </View>

      {/* Chat */}
      <ScrollView
        ref={scrollViewRef}
        style={styles.chatContainer}
        contentContainerStyle={styles.chatContent}
        onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
        showsVerticalScrollIndicator={false}
      >
        {messages.map((msg) => (
          <View
            key={msg.id}
            style={[styles.msgRow, msg.sender === 'user' ? styles.userRow : styles.aiRow]}
          >
            {msg.sender === 'ai' && <AIAvatar />}
            <View style={[styles.bubble, msg.sender === 'user' ? styles.userBubble : styles.aiBubble]}>
              <Text style={[styles.bubbleText, msg.sender === 'user' ? styles.userBubbleText : styles.aiBubbleText]}>
                {msg.text}
              </Text>
              <Text style={styles.timeStamp}>{msg.timestamp}</Text>
            </View>
          </View>
        ))}

        {isLoading && (
          <View style={[styles.msgRow, styles.aiRow]}>
            <AIAvatar />
            <View style={[styles.bubble, styles.aiBubble, styles.typingBubble]}>
              <TypingIndicator />
            </View>
          </View>
        )}
      </ScrollView>

      {/* Quick Actions */}
      {messages.length === 1 && (
        <View style={styles.chipsWrap}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsScroll}>
            {quickActions.map((qa, i) => (
              <QuickChip key={i} icon={qa.icon} label={qa.label} onPress={() => setInputText(qa.label)} />
            ))}
          </ScrollView>
        </View>
      )}

      {/* Input */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 20 : 0}
      >
        <View style={styles.inputBar}>
          <TextInput
            style={styles.textInput}
            placeholder="Ask your coach..."
            placeholderTextColor={COLORS.textLight}
            value={inputText}
            onChangeText={setInputText}
            multiline
            maxLength={500}
          />
          <TouchableOpacity
            style={[styles.sendBtn, (!inputText.trim() || isLoading) && styles.sendBtnDisabled]}
            onPress={handleSend}
            disabled={!inputText.trim() || isLoading}
            activeOpacity={0.7}
          >
            <Send size={18} color={COLORS.white} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  /* Header */
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(226,232,240,0.6)',
    ...{
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.04,
      shadowRadius: 4,
      elevation: 2,
    },
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  headerTitle: {
    ...FONTS.h3,
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '700',
  },
  onlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  onlineDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: COLORS.success,
    marginRight: 5,
  },
  onlineText: {
    ...FONTS.body2,
    color: COLORS.success,
    fontSize: 11,
    fontWeight: '600',
  },
  /* Chat */
  chatContainer: {
    flex: 1,
  },
  chatContent: {
    padding: SPACING.lg,
    paddingBottom: SPACING.md,
    gap: SPACING.md,
  },
  msgRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    maxWidth: '88%',
  },
  userRow: {
    alignSelf: 'flex-end',
    flexDirection: 'row-reverse',
  },
  aiRow: {
    alignSelf: 'flex-start',
  },
  aiAvatar: {
    width: 32,
    height: 32,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
    marginBottom: 4,
  },
  bubble: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 2,
    borderRadius: 20,
    maxWidth: '100%',
  },
  userBubble: {
    backgroundColor: COLORS.primary,
    borderBottomRightRadius: 6,
    borderTopRightRadius: 20,
    borderTopLeftRadius: 20,
    borderBottomLeftRadius: 20,
  },
  aiBubble: {
    backgroundColor: COLORS.white,
    borderBottomLeftRadius: 6,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderBottomRightRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(226,232,240,0.8)',
    ...{
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.03,
      shadowRadius: 3,
      elevation: 1,
    },
  },
  typingBubble: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    minWidth: 64,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bubbleText: {
    ...FONTS.body1,
    lineHeight: 22,
    fontSize: 14,
  },
  userBubbleText: {
    color: COLORS.white,
  },
  aiBubbleText: {
    color: COLORS.text,
  },
  timeStamp: {
    fontSize: 9,
    marginTop: 6,
    color: 'rgba(0,0,0,0.35)',
    alignSelf: 'flex-end',
  },
  /* Typing */
  typingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    height: 14,
  },
  typingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.primary,
  },
  /* Chips */
  chipsWrap: {
    paddingVertical: SPACING.sm,
    backgroundColor: '#f8fafc',
  },
  chipsScroll: {
    paddingHorizontal: SPACING.lg,
    gap: SPACING.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: 'rgba(226,232,240,0.8)',
    ...{
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.03,
      shadowRadius: 2,
      elevation: 1,
    },
  },
  chipText: {
    ...FONTS.body2,
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '600',
  },
  /* Input */
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    paddingHorizontal: SPACING.lg,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: 'rgba(226,232,240,0.6)',
    gap: SPACING.md,
  },
  textInput: {
    flex: 1,
    backgroundColor: '#f1f5f9',
    borderRadius: 22,
    paddingHorizontal: SPACING.lg,
    paddingVertical: Platform.OS === 'ios' ? 12 : 8,
    ...FONTS.body1,
    fontSize: 14,
    color: COLORS.text,
    maxHeight: 100,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...{
      shadowColor: COLORS.primary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.25,
      shadowRadius: 6,
      elevation: 3,
    },
  },
  sendBtnDisabled: {
    backgroundColor: '#cbd5e1',
    shadowOpacity: 0,
    elevation: 0,
  },
});

export default AIChatbotScreen;
