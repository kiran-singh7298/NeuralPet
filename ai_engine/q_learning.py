import random
from dataclasses import dataclass


# ==========================================
# AI CONFIGURATION
# ==========================================

@dataclass
class LearningConfig:

    learning_rate: float = 0.2

    discount_factor: float = 0.9

    initial_epsilon: float = 0.8

    minimum_epsilon: float = 0.1

    epsilon_decay: float = 0.97


# ==========================================
# Q-LEARNING AGENT
# ==========================================

class QLearningAgent:

    def __init__(self, config=None):

        self.config = config or LearningConfig()

    # --------------------------------------
    # Calculate exploration probability
    # --------------------------------------

    def get_epsilon(self, total_attempts):

        return max(
            self.config.minimum_epsilon,
            self.config.initial_epsilon
            * (
                self.config.epsilon_decay
                ** max(0, total_attempts)
            )
        )

    # --------------------------------------
    # Select an action
    # --------------------------------------

    def select_action(
        self,
        available_actions,
        q_values,
        total_attempts=0
    ):

        if not available_actions:

            raise ValueError(
                "No available actions."
            )

        epsilon = self.get_epsilon(
            total_attempts
        )

        # Explore unfamiliar actions

        if random.random() < epsilon:

            return {
                "action": random.choice(
                    available_actions
                ),
                "strategy": "exploration",
                "epsilon": epsilon
            }

        # Exploit previously learned actions

        highest_q = max(
            q_values.get(action, 0.0)
            for action in available_actions
        )

        best_actions = [
            action
            for action in available_actions
            if q_values.get(action, 0.0)
            == highest_q
        ]

        return {
            "action": random.choice(
                best_actions
            ),
            "strategy": "exploitation",
            "epsilon": epsilon
        }

    # --------------------------------------
    # Update Q-value after receiving feedback
    # --------------------------------------

    def update_q_value(
        self,
        current_q,
        reward,
        next_max_q=0.0,
        is_terminal=True
    ):

        alpha = self.config.learning_rate

        gamma = self.config.discount_factor

        future_reward = (
            0.0
            if is_terminal
            else gamma * next_max_q
        )

        updated_q = current_q + alpha * (
            reward
            + future_reward
            - current_q
        )

        return round(updated_q, 6)

    # --------------------------------------
    # Calculate training reward
    # --------------------------------------

    def calculate_reward(
        self,
        is_correct,
        feedback="none"
    ):

        if not is_correct:

            return -1.0

        if feedback == "treat":

            return 10.0

        if feedback == "praise":

            return 5.0

        return 0.0

    # --------------------------------------
    # Calculate observed learning progress
    # --------------------------------------

    def calculate_mastery(
        self,
        successful_attempts,
        total_attempts
    ):

        if total_attempts <= 0:

            return 0.0

        success_rate = (
            successful_attempts
            / total_attempts
        )

        practice_factor = min(
            1.0,
            total_attempts / 10
        )

        mastery = (
            success_rate
            * practice_factor
            * 100
        )

        return round(
            max(0, min(100, mastery)),
            2
        )